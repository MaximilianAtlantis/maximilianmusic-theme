<?php
if (!defined('ABSPATH')) exit;
/* ---------- Музыка: слушать можно, прямых ссылок на файлы нет ----------
   Плеер получает подписанную ссылку на сутки. Она работает только внутри плеера этого сайта и отдаёт файл небольшими кусками. */
function mm_music_file($p) {
	if (!preg_match('~^/Music[\w-]*/[^\0]+\.mp3$~u', $p) || strpos($p, '..') !== false) return '';
	foreach (array(dirname(untrailingslashit(ABSPATH)) . '/maximilian-music', untrailingslashit(ABSPATH)) as $b) { $f = $b . $p; if (@is_file($f)) return $f; }
	return '';
}
function mm_sign($src) {
	$u = wp_parse_url(html_entity_decode($src));
	if (!empty($u['host']) && $u['host'] !== wp_parse_url(get_option('home'), PHP_URL_HOST)) return $src;
	$p = rawurldecode(isset($u['path']) ? $u['path'] : '');
	if (!mm_music_file($p)) return $src;
	$d = $p . '|' . (int) (floor(time() / DAY_IN_SECONDS) + 2);
	return mm_site() . '/?mm=' . rtrim(strtr(base64_encode($d . '|' . substr(hash_hmac('sha256', $d, wp_salt('auth')), 0, 24)), '+/', '-_'), '=');
}
function mm_token($t) {
	$x = explode('|', (string) base64_decode(strtr((string) $t, '-_', '+/')));
	return count($x) === 3 && hash_equals(substr(hash_hmac('sha256', $x[0] . '|' . $x[1], wp_salt('auth')), 0, 24), $x[2]) && (int) $x[1] * DAY_IN_SECONDS >= time() ? $x[0] : '';
}
/* Волна трека: громкость читаем прямо из заголовков mp3, без декодирования. Считается один раз и запоминается. */
function mm_wave($f, $n = 300) {
	$h = @fopen($f, 'rb'); if (!$h) return array();
	$size = filesize($f); $pos = 0; $b = fread($h, 10);
	if (substr($b, 0, 3) === 'ID3') $pos = 10 + ((ord($b[6]) & 127) << 21 | (ord($b[7]) & 127) << 14 | (ord($b[8]) & 127) << 7 | (ord($b[9]) & 127));
	$br1 = array(0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320); $br2 = array(0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160);
	$sr = array(3 => array(44100, 48000, 32000), 2 => array(22050, 24000, 16000), 0 => array(11025, 12000, 8000));
	$v = array(); $buf = ''; $at = 0; $miss = 0;
	while ($pos + 48 < $size && count($v) < 200000) {
		if ($pos < $at || $pos + 48 > $at + strlen($buf)) { fseek($h, $pos); $buf = fread($h, 262144); $at = $pos; if (strlen($buf) < 48) break; }
		$o = $pos - $at; $b1 = ord($buf[$o + 1]); $b2 = ord($buf[$o + 2]); $ver = $b1 >> 3 & 3; $bi = $b2 >> 4; $si = $b2 >> 2 & 3;
		if ($buf[$o] !== "\xFF" || ($b1 & 0xE6) !== 0xE2 || $ver === 1 || $bi === 0 || $bi === 15 || $si === 3) { $pos++; if (++$miss > 300000) break; continue; }
		$one = $ver === 3; $len = (int) floor(($one ? 144000 * $br1[$bi] : 72000 * $br2[$bi]) / $sr[$ver][$si]) + ($b2 >> 1 & 1);
		$ch = (ord($buf[$o + 3]) >> 6) === 3 ? 1 : 2; $p = $o + 4 + ($b1 & 1 ? 0 : 2); $base = $one ? ($ch === 1 ? 18 : 20) : ($ch === 1 ? 9 : 10); $w = $one ? 59 : 63;
		for ($g = 0; $g < ($one ? 2 : 1); $g++) {
			$m = 0;
			for ($c = 0; $c < $ch; $c++) {
				$bit = $base + ($g * $ch + $c) * $w; $x = 0; for ($k = 0, $q = $p + ($bit >> 3); $k < 5; $k++) $x = $x << 8 | ord($buf[$q + $k]);
				$x = $x >> (40 - ($bit & 7) - 29) & 0x1FFFFFFF; $len23 = $x >> 17; $big = $x >> 8 & 511; $gain = $x & 255;
				if ($len23 && $big) $m = max($m, pow(2, ($gain - 210) / 4 * .6));
			}
			$v[] = $m;
		}
		$pos += $len;
	}
	fclose($h); $c = count($v); if ($c < 4) return array();
	$n = min($n, $c); $r = array();
	for ($i = 0; $i < $n; $i++) { $a = (int) floor($i * $c / $n); $z = max($a + 1, (int) floor(($i + 1) * $c / $n)); $s = 0; for ($k = $a; $k < $z; $k++) $s += $v[$k] * $v[$k]; $r[] = sqrt($s / ($z - $a)); }
	$t = $r; sort($t); $top = max(1e-9, $t[(int) floor(count($t) * .98)]);
	foreach ($r as $i => $x) $r[$i] = (int) round(100 * pow(min(1, $x / $top), .8));
	return $r;
}
add_action('init', function () {
	if (empty($_GET['mmw']) || !is_string($_GET['mmw'])) return;
	$p = mm_token($_GET['mmw']); $f = $p ? mm_music_file($p) : ''; if (!$f) { status_header(404); exit; }
	$k = 'mm_wave_' . md5($p . filesize($f)); $w = get_option($k); $adm = current_user_can('edit_theme_options');
	/* точную волну присылает браузер администратора, один раз на трек */
	if ($adm && isset($_POST['wave']) && check_ajax_referer('mm_wave', 'n', false)) { $w = array_slice(array_map(function ($x) { return max(0, min(100, (int) $x)); }, explode(',', (string) $_POST['wave'])), 0, 300); if (count($w) === 300) update_option($k, array('ok' => 1, 'w' => $w), false); exit; }
	if (!is_array($w) || empty($w['w'])) { $w = array('ok' => 0, 'w' => mm_wave($f)); update_option($k, $w, false); }
	while (ob_get_level()) ob_end_clean();
	header('Content-Type: application/json'); header('Cache-Control: private, max-age=' . (!$adm && $w['ok'] ? 86400 : 0)); header('X-Robots-Tag: noindex'); echo wp_json_encode($w); exit;
}, 0);
add_action('init', function () {
	if (empty($_GET['mm']) || !is_string($_GET['mm'])) return;
	$no = function ($c) { status_header($c); nocache_headers(); exit; };
	$x = array(mm_token($_GET['mm'])); if (!$x[0]) $no(403);
	$h = function ($k) { return isset($_SERVER[$k]) ? (string) $_SERVER[$k] : ''; };
	$dest = $h('HTTP_SEC_FETCH_DEST'); $ref = wp_parse_url($h('HTTP_REFERER'), PHP_URL_HOST); $me = wp_parse_url(get_option('home'), PHP_URL_HOST);
	$full = $dest === 'empty' && !empty($_GET['full']) && current_user_can('edit_theme_options');
	if (!$full && ($dest !== '' ? ($dest !== 'audio' && $dest !== 'video') || !in_array($h('HTTP_SEC_FETCH_SITE'), array('', 'same-origin'), true) : $ref !== $me)) $no(403);
	$f = mm_music_file($x[0]); if (!$f) $no(404);
	$n = filesize($f); $a = 0; $b = $n - 1;
	if (preg_match('~^bytes=(\d*)-(\d*)$~', $h('HTTP_RANGE'), $m) && ($m[1] !== '' || $m[2] !== '')) { if ($m[1] === '') $a = max(0, $n - (int) $m[2]); else { $a = (int) $m[1]; if ($m[2] !== '') $b = min($b, (int) $m[2]); } }
	if ($a > $b) { header('Content-Range: bytes */' . $n); $no(416); }
	if (!$full) $b = min($b, $a + 1572864 - 1);
	while (ob_get_level()) ob_end_clean();
	@ini_set('zlib.output_compression', 'Off');
	status_header($full ? 200 : 206); header('Content-Type: audio/mpeg'); header('Accept-Ranges: bytes'); header("Content-Range: bytes $a-$b/$n"); header('Content-Length: ' . ($b - $a + 1)); header('Cache-Control: private, no-store'); header('Cross-Origin-Resource-Policy: same-origin'); header('X-Robots-Tag: noindex'); header('X-Accel-Buffering: no');
	if ($h('REQUEST_METHOD') === 'HEAD') exit;
	$r = fopen($f, 'rb'); fseek($r, $a); $l = $b - $a + 1;
	while ($l > 0 && !feof($r) && !connection_aborted()) { $z = fread($r, min(65536, $l)); $l -= strlen($z); echo $z; flush(); }
	exit;
}, 0);
/* ---------- Внешний вид → «Музыка под замком»: папки с mp3 переезжают туда, где их нельзя открыть по прямому адресу ---------- */
function mm_vault() { return dirname(untrailingslashit(ABSPATH)) . '/maximilian-music'; }
function mm_vault_dirs($b) {
	$r = array(); foreach ((array) @glob($b . '/Music*', GLOB_ONLYDIR) as $d) {
		$n = 0; $x = array(); $z = 0; foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d, FilesystemIterator::SKIP_DOTS)) as $f) { if (!$f->isFile()) continue; $z += $f->getSize(); if (strtolower($f->getExtension()) === 'mp3') $n++; else { $e = strtolower($f->getExtension()); $x[$e] = (isset($x[$e]) ? $x[$e] : 0) + 1; } }
		$r[basename($d)] = array('mp3' => $n, 'other' => $x, 'size' => $z);
	} return $r;
}
add_action('admin_menu', function () {
	add_theme_page('Музыка под замком', 'Музыка под замком', 'manage_options', 'mm-vault', function () {
		$root = untrailingslashit(ABSPATH); $v = mm_vault(); $msg = array();
		if (isset($_POST['do']) && check_admin_referer('mm_vault')) {
			$in = $_POST['do'] === 'lock'; $from = $in ? $root : $v; $to = $in ? $v : $root;
			if ($in && !is_dir($v) && !@mkdir($v, 0750)) $msg[] = 'Не получилось создать папку ' . $v;
			else foreach (mm_vault_dirs($from) as $d => $i) { if (!$i['mp3'] && empty($i['other']['zip']) && empty($i['other']['rar'])) continue; if (file_exists("$to/$d")) { $msg[] = "$d: там уже есть такая папка, не трогаю"; continue; } $msg[] = $d . (@rename("$from/$d", "$to/$d") ? ': перенесена' : ': не получилось перенести'); }
		}
		echo '<div class="wrap"><h1>Музыка под замком</h1>'; foreach ($msg as $m) echo '<div class="notice notice-info"><p>' . esc_html($m) . '</p></div>';
		foreach (array('Открыты по прямому адресу' => $root, 'Под замком' => $v) as $t => $b) { echo '<h2>' . esc_html($t) . '</h2><p><code>' . esc_html($b) . '</code> ' . (@is_dir($b) ? (@is_writable($b) ? 'можно записывать' : 'записывать нельзя') : 'папки пока нет, выше: ' . (@is_writable(dirname($b)) ? 'можно записывать' : 'записывать нельзя')) . '</p><ul>'; foreach (@is_dir($b) ? mm_vault_dirs($b) : array() as $d => $i) echo '<li>' . esc_html($d . ': mp3 ' . $i['mp3'] . ', ' . size_format($i['size']) . ($i['other'] ? ', другие файлы ' . wp_json_encode($i['other']) : '')) . '</li>'; echo '</ul>'; }
		mm_vault_upload_ui(); echo '<form method="post">'; wp_nonce_field('mm_vault'); echo '<button class="button button-primary" name="do" value="lock">Закрыть прямые адреса</button> <button class="button" name="do" value="open">Вернуть папки назад</button></form></div>';
	});
});
/* Новые версии треков: zip или mp3 едут кусками, старые файлы откладываются в папку _old, ничего не стирается */
function mm_vault_upload_ui() { ?>
<h2>Заменить треки новыми версиями</h2><p>Выберите zip-архивы альбомов или отдельные mp3 (можно сразу все). Заменяются полные треки и демо с такими же именами, остальное не трогается. Старые файлы остаются в папке <code>_old</code>.</p>
<p><input type="file" id="mmf" multiple accept=".zip,.mp3"> <button type="button" class="button button-primary" id="mmgo">Загрузить</button></p><progress id="mmp" max="100" value="0" style="width:420px;max-width:100%"></progress><pre id="mml" style="white-space:pre-wrap"></pre>
<script>(function(){var g=document.getElementById('mmgo'),l=document.getElementById('mml'),p=document.getElementById('mmp');g.onclick=async function(){var F=[].slice.call(document.getElementById('mmf').files),C=1500000,T=0,D=0;if(!F.length)return;g.disabled=true;F.forEach(function(f){T+=f.size});for(var f of F){var id=Math.random().toString(36).slice(2,12),ok=true;for(var o=0;o<f.size&&ok;o+=C){for(var t=0;t<4;t++){try{var d=new FormData();d.append('action','mm_vault_put');d.append('n','<?php echo wp_create_nonce('mm_put'); ?>');d.append('id',id);d.append('name',f.name);d.append('off',o);d.append('end',o+C>=f.size?1:0);d.append('c',f.slice(o,o+C));var r=await fetch(ajaxurl,{method:'POST',body:d,credentials:'same-origin'}),j=await r.json();if(!j.success)throw new Error(j.data||r.status);if(j.data&&j.data.length)l.textContent+=f.name+'\n  '+j.data.join('\n  ')+'\n';break}catch(e){if(t===3){l.textContent+=f.name+': не получилось ('+e.message+')\n';ok=false}else await new Promise(function(z){setTimeout(z,1500)})}}D+=Math.min(C,f.size-o);p.value=D/T*100}}l.textContent+='Готово.\n';g.disabled=false}})()</script>
<?php }
add_action('wp_ajax_mm_vault_put', function () {
	if (!current_user_can('manage_options') || !check_ajax_referer('mm_put', 'n', false)) wp_send_json_error('нет прав');
	$id = preg_replace('~[^a-z0-9]~', '', (string) $_POST['id']); $v = mm_vault(); $root = is_dir("$v/Music") ? "$v/Music" : untrailingslashit(ABSPATH) . '/Music'; $tmp = dirname($root) . "/_up_$id"; $off = (int) $_POST['off'];
	if (!$id || empty($_FILES['c']['tmp_name']) || !is_uploaded_file($_FILES['c']['tmp_name'])) wp_send_json_error('кусок не дошёл');
	clearstatcache(); if ($off && (!is_file($tmp) || filesize($tmp) < $off)) wp_send_json_error('порядок кусков');
	$h = fopen($tmp, $off ? 'r+b' : 'wb'); if (!$h) wp_send_json_error('нет места для записи'); fseek($h, $off); $ok = fwrite($h, file_get_contents($_FILES['c']['tmp_name'])); fclose($h); if (!$ok) wp_send_json_error('не записалось');
	if (empty($_POST['end'])) wp_send_json_success();
	@set_time_limit(300); $have = array(); foreach (array(untrailingslashit(ABSPATH), $v) as $b0) foreach ((array) @glob($b0 . '/Music*', GLOB_ONLYDIR) as $d0) foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d0, FilesystemIterator::SKIP_DOTS)) as $f) if (strtolower($f->getExtension()) === 'mp3') $have[strtolower($f->getFilename())] = $f->getPathname();
	$n = 0; $bad = array(); $put = function ($src, $name) use ($have, $root, &$n, &$bad) {
		$k = strtolower(basename($name)); if (!isset($have[$k])) { $bad[] = basename($name) . ': на сайте такого имени нет, пропущен'; return; }
		$x = file_get_contents($src, false, null, 0, 3); if ($x !== 'ID3' && substr($x, 0, 1) !== "\xFF") { $bad[] = basename($name) . ': это не mp3'; return; }
		$b = file_get_contents($src, false, null, 0, 10); $tg = $x === 'ID3' ? ((ord($b[6]) & 127) << 21 | (ord($b[7]) & 127) << 14 | (ord($b[8]) & 127) << 7 | (ord($b[9]) & 127)) : 0; if (filesize($src) - $tg < 100000) { $bad[] = basename($name) . ': в файле нет звука, старый трек оставлен'; return; }
		$to = $have[$k]; $old = dirname($root) . '/_old/' . (strpos($to, '/Music-Demo/') !== false ? 'Music-Demo/' : '') . basename(dirname($to)); wp_mkdir_p($old); $b = $old . '/' . basename($to); if (!is_file($b) && !@copy($to, $b)) { $bad[] = basename($name) . ': не смог отложить старую версию'; return; }
		if (@copy($src, $to . '.new') && @rename($to . '.new', $to)) $n++; else $bad[] = basename($name) . ': не записался';
	};
	$name = sanitize_file_name(wp_unslash((string) $_POST['name']));
	if (preg_match('~\.zip$~i', $name)) {
		if (!class_exists('ZipArchive')) wp_send_json_error('на сервере нет распаковщика zip');
		$z = new ZipArchive(); if ($z->open($tmp) !== true) { @unlink($tmp); wp_send_json_error('архив не читается'); }
		for ($i = 0; $i < $z->numFiles; $i++) { $e = $z->getNameIndex($i); if (!preg_match('~\.mp3$~i', $e) || strpos($e, '__MACOSX') !== false) continue; $s = $z->getStream($e); $t = $tmp . '_f'; $w = fopen($t, 'wb'); stream_copy_to_stream($s, $w); fclose($w); fclose($s); $put($t, $e); @unlink($t); }
		$z->close();
	} else $put($tmp, $name);
	@unlink($tmp); wp_send_json_success(array_merge(array("заменено треков: $n"), $bad));
});
