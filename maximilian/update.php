<?php
/* Обновление темы одной кнопкой: сайт сам забирает её с GitHub, прошлую версию сохраняет и сам возвращает, если новая не работает */
if (!defined('ABSPATH')) exit;
const MM_REPO = 'MaximilianAtlantis/maximilianmusic-theme';

function mm_ver($dir) { return preg_match('~^Version:\s*(\S+)~m', (string) @file_get_contents($dir . '/style.css', false, null, 0, 2000), $m) ? $m[1] : ''; }
function mm_old() { return dirname(untrailingslashit(ABSPATH)) . '/maximilian-music/_theme'; }
function mm_files($d) { $r = array(); foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d, FilesystemIterator::SKIP_DOTS)) as $f) if ($f->isFile() && !$f->isLink()) $r[] = ltrim(substr($f->getPathname(), strlen($d)), '/'); return $r; }
function mm_copy($from, $to, $clean = false) {
	$n = mm_files($from);
	foreach ($n as $f) { if (!wp_mkdir_p(dirname("$to/$f")) || !copy("$from/$f", "$to/$f")) return false; if (function_exists('opcache_invalidate') && substr($f, -4) === '.php') @opcache_invalidate("$to/$f", true); }
	/* шрифты в открытом хранилище не лежат, поэтому их не трогаем */
	if ($clean) foreach (array_diff(mm_files($to), $n) as $f) if (strpos($f, 'fonts/') !== 0) @unlink("$to/$f");
	return true;
}
function mm_alive() {
	foreach (array('/', '/music/', '/contact/') as $p) {
		$r = wp_remote_get(home_url($p . '?mmcheck=' . time()), array('timeout' => 25, 'sslverify' => false));
		if (is_wp_error($r)) return 'сайт не ответил: ' . $r->get_error_message();
		if (wp_remote_retrieve_response_code($r) >= 500 || strpos(wp_remote_retrieve_body($r), 'id="main"') === false) return 'страница ' . $p . ' не открылась';
	}
	return '';
}
function mm_update($sha) {
	if (!preg_match('~^[0-9a-f]{40}$~', $sha)) return array(false, 'нужен номер версии из хранилища');
	require_once ABSPATH . 'wp-admin/includes/file.php'; @set_time_limit(300); WP_Filesystem();
	$here = get_template_directory(); $was = mm_ver($here); $zip = download_url('https://codeload.github.com/' . MM_REPO . '/zip/' . $sha, 120); if (is_wp_error($zip)) return array(false, 'GitHub не отдал файл: ' . $zip->get_error_message());
	$tmp = get_temp_dir() . 'mm-' . wp_generate_password(12, false); wp_mkdir_p($tmp); $ok = unzip_file($zip, $tmp); @unlink($zip); global $wp_filesystem;
	$new = glob($tmp . '/*', GLOB_ONLYDIR); $new = $new ? $new[0] . '/maximilian' : ''; $done = function ($a, $b) use ($tmp, $wp_filesystem) { $wp_filesystem->delete($tmp, true); return array($a, $b); };
	if (is_wp_error($ok) || !$new || !mm_ver($new) || strpos((string) @file_get_contents($new . '/style.css', false, null, 0, 300), 'Maximilian') === false) return $done(false, 'в архиве не та тема');
	foreach (array('functions.php', 'header.php', 'footer.php', 'page.php', 'player.js', 'cosmos.js', 'update.php') as $f) if (!is_file("$new/$f") || !filesize("$new/$f")) return $done(false, 'в архиве нет ' . $f);
	foreach (mm_files($new) as $f) if (substr($f, -4) === '.php') { try { token_get_all(file_get_contents("$new/$f"), TOKEN_PARSE); } catch (\ParseError $e) { return $done(false, 'ошибка в ' . $f . ': ' . $e->getMessage()); } }
	$save = mm_old() . '/' . $was; if (!is_dir($save) && !mm_copy($here, $save)) return $done(false, 'не удалось сохранить прошлую версию, ничего не менял');
	if (!mm_copy($new, $here, true)) { mm_copy($save, $here, true); return $done(false, 'не удалось записать файлы, вернул ' . $was); }
	$bad = mm_alive(); if ($bad) { mm_copy($save, $here, true); return $done(false, $bad . '. Вернул версию ' . $was); }
	return $done(true, 'было ' . $was . ', стало ' . mm_ver($here));
}
add_action('wp_ajax_mm_update', function () {
	check_ajax_referer('mm-update'); if (!current_user_can('update_themes') || !current_user_can('install_themes')) wp_send_json_error('нет прав', 403);
	$b = isset($_POST['back']) ? sanitize_file_name(wp_unslash($_POST['back'])) : '';
	if ($b !== '') { $d = mm_old() . '/' . $b; if (!preg_match('~^\d+(\.\d+)+$~', $b) || !is_dir($d)) wp_send_json_error('такой версии нет'); mm_copy($d, get_template_directory(), true) ? wp_send_json_success('вернул версию ' . $b) : wp_send_json_error('не удалось вернуть'); }
	list($ok, $t) = mm_update(isset($_POST['sha']) ? sanitize_text_field(wp_unslash($_POST['sha'])) : ''); $ok ? wp_send_json_success($t) : wp_send_json_error($t);
});
add_action('admin_menu', function () { add_theme_page('Обновление темы', 'Обновление темы', 'update_themes', 'mm-update', function () {
	$old = array_map('basename', glob(mm_old() . '/*', GLOB_ONLYDIR) ?: array()); usort($old, 'version_compare'); $old = array_reverse($old);
	echo '<div class="wrap"><h1>Обновление темы</h1><p>Сейчас стоит версия <b id="mmv">' . esc_html(mm_ver(get_template_directory())) . '</b>. Сайт заберёт новую с <a href="https://github.com/' . MM_REPO . '">GitHub</a>, прошлую сохранит. Если новая не заработает, сайт сам вернёт прежнюю.</p><p><button class="button button-primary button-hero" id="mmu">Обновить</button> <span id="mmr" style="font-size:16px"></span></p>';
	if ($old) { echo '<h2>Вернуть прошлую версию</h2><p>'; foreach ($old as $o) echo '<button class="button" data-back="' . esc_attr($o) . '">' . esc_html($o) . '</button> '; echo '</p>'; }
	echo '<script>(function(){var r=document.getElementById("mmr"),n=' . wp_json_encode(wp_create_nonce('mm-update')) . ';function go(d){d.append("action","mm_update");d.append("_ajax_nonce",n);r.textContent="Работаю, подождите…";return fetch(ajaxurl,{method:"POST",body:d}).then(function(x){return x.json()}).then(function(j){r.textContent=(j.success?"Готово: ":"Не обновил: ")+j.data}).catch(function(){r.textContent="Сайт не ответил, обновите страницу"})}
document.getElementById("mmu").onclick=function(){r.textContent="Смотрю GitHub…";fetch("https://api.github.com/repos/' . MM_REPO . '/commits/main",{cache:"no-store"}).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(j){var d=new FormData;d.append("sha",j.sha);return go(d)}).catch(function(){r.textContent="GitHub не ответил"})};
document.querySelectorAll("[data-back]").forEach(function(b){b.onclick=function(){var d=new FormData;d.append("back",b.dataset.back);go(d)}})})()</script></div>';
}); });
