<?php
if (!defined('ABSPATH')) exit;
require get_template_directory() . '/lang.php';
require get_template_directory() . '/stream.php';
require get_template_directory() . '/update.php';

/* ---------- Основа ---------- */
add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
	add_theme_support('post-thumbnails');
	add_theme_support('responsive-embeds');
	add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'script', 'style'));
	register_nav_menus(array('main' => 'Главное меню'));
});
add_action('wp_enqueue_scripts', function () {
	$v = wp_get_theme()->get('Version');
	wp_enqueue_style('maximilian', get_stylesheet_uri(), array(), $v);
	wp_enqueue_script('maximilian', get_template_directory_uri() . '/player.js', array(), $v, true);
	wp_enqueue_script('maximilian-cosmos', get_template_directory_uri() . '/cosmos.js', array('maximilian'), $v, true);
	wp_enqueue_script('maximilian-covers', get_template_directory_uri() . '/covers.js', array('maximilian-cosmos'), $v, true);
	wp_enqueue_script('maximilian-leave', get_template_directory_uri() . '/leave.js', array('maximilian'), $v, true);
	wp_localize_script('maximilian', 'MM', array('waveNonce' => current_user_can('edit_theme_options') && !is_customize_preview() ? wp_create_nonce('mm_wave') : '', 'preview' => is_customize_preview(), 'play' => mm_t('Играть', 'Play'), 'pause' => mm_t('Пауза', 'Pause'), 'albums' => array_values(array_map(function ($a) { return $a['url']; }, mm_albums()))));
});
add_action('wp_enqueue_scripts', function () {
	foreach (array('edsanimate-animo-css', 'edsanimate-block-style', 'wp-showhide', 'mp3-jplayer', '801') as $h) wp_dequeue_style($h);
	foreach (array('edsanimate-animo-script', 'edsanimate-throttle-debounce-script', 'viewportcheck-script', 'edsanimate-script', 'edsanimate-site-script') as $h) wp_dequeue_script($h);
}, 999);

/* Надписи темы на двух языках */
function mm_t($ru, $en) {
	return MM_EN ? $en : $ru;
}
function mm_opt($k) {
	$d = array(
		'videos' => 'zB001tUbydw YQnIBpR6xM8 AL2xMw-KtWc',
	);
	return get_theme_mod('mm_' . $k, $d[$k]);
}
add_action('customize_register', function ($c) {
	$c->add_section('mm', array('title' => 'Тексты главной', 'priority' => 20));
	foreach (array('videos' => 'Видео с YouTube: коды через пробел') as $k => $l) {
		$c->add_setting('mm_' . $k, array('default' => mm_opt($k), 'sanitize_callback' => 'sanitize_textarea_field'));
		$c->add_control('mm_' . $k, array('label' => $l, 'section' => 'mm', 'type' => 'textarea'));
	}
});

/* ---------- Старые вставки кода: оставляем только Метрику и скрытие значка рекапчи ---------- */
add_action('template_redirect', function () {
	ob_start(function ($h) {
		$r = preg_replace_callback('~<!-- start Simple Custom CSS and JS -->.*?<!-- end Simple Custom CSS and JS -->\s*~s', function ($m) {
			return preg_match('~mc\.yandex|grecaptcha-badge~', $m[0]) ? $m[0] : '';
		}, $h);
		if ($r === null) return $h;
		$s = preg_replace(array(
			'~<link[^>]+id=["\'](?:801-css|mp3-jplayer-css)["\'][^>]*>~',
			'~<script[^>]+ajax\.googleapis\.com/ajax/libs/jquery/[^>]*></script>~',
			'~<link[^>]+href=["\'](?:https?:)?//fonts\.(?:googleapis|gstatic)\.com[^>]*>~',
			'~<style>\s*(?:@import url\([^)]*fonts\.googleapis\.com[^)]*\);\s*)+</style>~',
		), '', $r);
		return $s === null ? $r : $s;
	});
}, 0);

/* ---------- Альбомы: берутся со страниц раздела Music ---------- */
function mm_tracks($html) {
	$out = array();
	if (preg_match_all('~<a\s[^>]*href="([^"]+\.mp3)"[^>]*>(.*?)</a>~is', $html, $m, PREG_SET_ORDER)) {
		foreach ($m as $x) $out[] = array('src' => $x[1], 'title' => trim(preg_replace('~^\s*\d+\s*[-–—]\s*~u', '', html_entity_decode(wp_strip_all_tags($x[2]), ENT_QUOTES, 'UTF-8'))));
	}
	return $out;
}
function mm_albums() {
	static $a = null;
	if ($a !== null) return $a;
	$a = array();
	$music = get_page_by_path('music');
	if (!$music) return $a;
	$demo = array();
	$dp = get_page_by_path('music-demo');
	if ($dp) foreach (mm_tracks($dp->post_content) as $t) if (preg_match('~Maximilian-Demo-(\d\d)-~', $t['src'], $m)) $demo[(int) $m[1]][] = $t;
	$covers = array(9 => 'stellar', 8 => 'quantum', 7 => 'quasar', 6 => 'dao', 5 => 'dreamlore', 4 => 'creation', 3 => 'love', 2 => 'time', 1 => 'atmosphere');
	foreach (get_posts(array('post_type' => 'page', 'post_parent' => $music->ID, 'numberposts' => 100, 'orderby' => 'name', 'order' => 'DESC')) as $p) {
		$n = (int) $p->post_name;
		$tracks = mm_tracks($p->post_content);
		if (!$n || !$tracks) continue;
		$name = html_entity_decode($p->post_title, ENT_QUOTES, 'UTF-8');
		$year = preg_match('~\((\d{4})\)~', $name, $m) ? $m[1] : '';
		$name = trim(preg_replace(array('~\s*[-–—]?\s*[\(\[]?\s*re-?master(?:ed)?\s*[\)\]]?~iu', '~^\d+\s*[-–—]\s*~u', '~\s*[-–—]?\s*\(\d{4}\)~u'), '', $name));
		$cover = get_the_post_thumbnail_url($p, 'large');
		$live = !$cover && isset($covers[$n]) ? $covers[$n] : '';
		if ($live) $cover = get_template_directory_uri() . '/covers/' . $live . '.jpg';
		$a[$p->ID] = array(
			'id' => $p->ID, 'n' => $n, 'name' => $name, 'year' => $year, 'url' => get_permalink($p), 'cover' => $cover, 'live' => $live,
			'tracks' => $tracks, 'demo' => isset($demo[$n]) ? $demo[$n] : array(),
			'shop' => preg_match('~https://shop\.avvadon\.org/product/[^"]+~', $p->post_content, $m) ? $m[0] : 'https://shop.avvadon.org/',
			'text' => $p->post_excerpt,
		);
	}
	return $a;
}
function mm_tracklist($tracks, $o = array()) {
	$o += array('album' => '', 'cover' => '', 'url' => '', 'demo' => array());
	$dm = $o['demo'] && isset($_GET['demo']);
	$h = '<ol class="tracks"' . ($dm ? ' data-mode="demo"' : '') . ' data-album="' . esc_attr($o['album']) . '" data-cover="' . esc_url($o['cover']) . '" data-url="' . esc_url($o['url']) . '">';
	foreach (array_values($tracks) as $i => $t) {
		$h .= '<li><button type="button" class="track" data-src="' . esc_url(mm_sign($t['src'])) . '" data-k="' . substr(md5(basename($t['src'])), 0, 10) . '"' . (isset($o['demo'][$i]) ? ' data-demo="' . esc_url(mm_sign($o['demo'][$i]['src'])) . '"' : '') . '><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1l12 7-12 7z" fill="url(#gld)"/></svg><span>' . esc_html($t['title']) . '</span><canvas class="wv" aria-hidden="true"></canvas><i></i></button></li>';
	}
	return $h . '</ol>';
}
/* Баннер магазина «Атлантида» с фениксом */
function mm_shop($url, $raw = false) {
	return '<a class="phoenix" href="' . ($raw ? $url : esc_url($url)) . '" aria-label="' . esc_attr(mm_t('Доступно в магазине «Атлантида»', 'Now available in the Atlantis shop')) . '"><span class="bird" aria-hidden="true" style="--b:url(' . esc_url(get_template_directory_uri()) . '/covers/phoenix.webp)"><img src="' . esc_url(get_template_directory_uri()) . '/covers/phoenix.webp" width="456" height="425" alt=""></span><span class="plate" aria-hidden="true"><b class="g3">' . mm_t('Доступно в магазине', 'Now available') . '</b></span></a>';
}
/* Обложка: обычная картинка, поверх которой covers.js рисует живую. Своя миниатюра у страницы альбома отключает живую. */
function mm_cover($a, $lazy = true, $alt = '') {
	return '<span class="lc"' . ($a['live'] ? ' data-live="' . esc_attr($a['live']) . '"' : '') . '><img class="cover"' . ($lazy ? ' loading="lazy"' : '') . ' width="800" height="800" src="' . esc_url($a['cover']) . '" alt="' . esc_attr($alt ? $alt : $a['name']) . '"></span>';
}
/* Солнечная система альбомов: на главной и на странице «Демо» */
function mm_orbit($all, $demo = false) { ?>
<div class="orbit grid"><i class="sun" aria-hidden="true"></i><?php foreach ($all as $a) echo mm_card($a, $demo); ?><button type="button" class="turn l" data-turn="1" aria-label="<?php echo mm_t('Повернуть влево', 'Turn left'); ?>"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path d="M11 2L4 8l7 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><button type="button" class="turn r" data-turn="-1" aria-label="<?php echo mm_t('Повернуть вправо', 'Turn right'); ?>"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path d="M5 2l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div>
<?php }
function mm_card($a, $demo = false) {
	return '<a class="card" href="' . esc_url($demo ? add_query_arg('demo', 1, $a['url']) : $a['url']) . '">' . mm_cover($a) . '<b>' . esc_html($a['name']) . '</b><small>' . esc_html($a['year']) . '</small></a>';
}
function mm_yt($id, $title = '') {
	return '<button type="button" class="yt" data-id="' . esc_attr($id) . '" aria-label="' . esc_attr(mm_t('Смотреть видео', 'Watch video') . ($title ? ': ' . $title : '')) . '"><img loading="lazy" src="https://i.ytimg.com/vi/' . esc_attr($id) . '/hqdefault.jpg" alt=""></button>';
}

/* ---------- Содержимое обычных страниц ---------- */
add_action('init', function () {
	$pass = function ($a, $c = '') { return do_shortcode((string) $c); };
	foreach (array('edsanimate_start', 'edsanimate_end', 'edsanimate') as $s) { remove_shortcode($s); add_shortcode($s, $pass); }
	remove_shortcode('showhide');
	add_shortcode('showhide', function ($a, $c = '') {
		$t = isset($a['more_text']) ? preg_replace('~^Show\s+~', '', $a['more_text']) : mm_t('Показать', 'Show');
		return '<details><summary>' . esc_html($t) . '</summary>' . do_shortcode((string) $c) . '</details>';
	});
}, 99);
add_filter('the_content', function ($c) {
	if (is_admin()) return $c;
	$c = preg_replace_callback('~(?:<a\s[^>]*href="[^"]+\.mp3"[^>]*>.*?</a>(?:\s|<br\s*/?>|&nbsp;)*)+~is', function ($m) {
		$t = mm_tracks($m[0]);
		$o = array('album' => get_the_title(), 'url' => get_permalink());
		if (preg_match('~Maximilian-(?:Demo-)?(\d\d)-~', $t[0]['src'], $x)) foreach (mm_albums() as $a) if ($a['n'] === (int) $x[1]) $o = array('album' => $a['name'], 'cover' => $a['cover'], 'url' => $a['url']);
		return mm_tracklist($t, $o);
	}, $c);
	return preg_replace('~<p class="[^"]*album-shop-link[^"]*">\s*<a href="([^"]+)".*?</a>\s*</p>~is', '<p>' . mm_shop('$1', true) . '</p>', $c);
}, -999);
add_filter('the_content', function ($c) {
	$c = preg_replace_callback('~(<div class="wp-block-embed__wrapper">)\s*https?://(?:youtu\.be/|www\.youtube\.com/watch\?v=)([\w-]{11})[^\s<]*\s*~', function ($m) { return $m[1] . mm_yt($m[2]); }, $c);
	return preg_replace_callback('~<iframe\b[^>]*?(?:youtube(?:-nocookie)?\.com/embed/)([\w-]{11})[^>]*>\s*</iframe>~i', function ($m) {
		return mm_yt($m[1], preg_match('~title="([^"]*)"~', $m[0], $t) ? html_entity_decode($t[1], ENT_QUOTES, 'UTF-8') : '');
	}, $c);
}, 50);

/* ---------- Разметка альбома для поисковиков ---------- */
add_action('wp_head', function () {
	$a = mm_albums();
	$id = get_queried_object_id();
	if (!is_page() || !isset($a[$id])) return;
	$a = $a[$id];
	$t = array();
	foreach ($a['tracks'] as $i => $x) $t[] = array('@type' => 'MusicRecording', 'position' => $i + 1, 'name' => $x['title']);
	echo '<script type="application/ld+json">' . wp_json_encode(array('@context' => 'https://schema.org', '@type' => 'MusicAlbum', 'name' => $a['name'], 'url' => $a['url'], 'image' => $a['cover'], 'datePublished' => $a['year'], 'numTracks' => count($t), 'byArtist' => array('@type' => 'MusicGroup', 'name' => 'Maximilian Atlantis', 'url' => home_url('/')), 'track' => $t), JSON_UNESCAPED_UNICODE) . "</script>\n";
});

/* ---------- Русские названия разделов ---------- */
function mm_name($slug, $title) {
	$n = array('new-album-stellar-eclipse' => 'Новости', 'music' => 'Музыка', 'music-demo' => 'Демо', 'songs' => 'Песни', 'video' => 'Видео', 'portfolio' => 'Портфолио', 'about' => 'Обо мне', 'guestbook' => 'Гостевая', 'contact' => 'Контакты', 'birthday' => 'День рождения');
	return isset($n[$slug]) ? mm_t($n[$slug], $title) : $title;
}
add_filter('wp_nav_menu_objects', function ($items, $args) {
	if ($args->theme_location !== 'main') return $items;
	$front = (int) get_option('page_on_front');
	foreach ($items as $k => $i) {
		if ($i->object !== 'page') continue;
		$slug = get_post_field('post_name', $i->object_id);
		if ((int) $i->object_id === $front || in_array($slug, array('birthday', 'portfolio', 'about', 'new-album-stellar-eclipse'), true)) unset($items[$k]);
		else { $i->title = mm_name($slug, $i->title); $i->classes[] = 's-' . $slug; }
	}
	/* «Демо» всегда сразу после «Музыки» */
	$items = array_values($items); $d = null;
	foreach ($items as $k => $i) if (in_array('s-music-demo', (array) $i->classes, true)) { $d = $i; unset($items[$k]); }
	if (!$d && ($p = get_page_by_path('music-demo')) && $p->post_status === 'publish') { $d = wp_setup_nav_menu_item($p); $d->title = mm_name('music-demo', $d->title); $d->classes = array('menu-item', 's-music-demo'); if (is_page($p->ID)) $d->classes[] = 'current-menu-item'; $d->current = is_page($p->ID); }
	$t = array('s-music-demo' => mm_t('Демо', 'Demo'), 's-songs' => mm_t('Песни', 'Songs'));
	foreach (array_merge($items, $d ? array($d) : array()) as $i) foreach ($t as $c => $n) if (in_array($c, (array) $i->classes, true)) $i->title = $n;
	if ($d) { $d->menu_item_parent = 0; $r = array(); $in = false; foreach ($items as $i) { $r[] = $i; if (in_array('s-music', (array) $i->classes, true)) { $r[] = $d; $in = true; } } if (!$in) array_unshift($r, $d); $items = $r; }
	return $items;
}, 10, 2);

/* ---------- Меню по умолчанию, пока не назначено своё ---------- */
function mm_links($list) {
	foreach ($list as $slug => $label) {
		$p = strpos($slug, 'http') === 0 ? null : get_page_by_path($slug);
		if (strpos($slug, 'http') !== 0 && (!$p || $p->post_status !== 'publish')) continue;
		$cur = $p && get_queried_object_id() === $p->ID ? ' aria-current="page"' : '';
		echo '<li class="s-' . esc_attr(preg_replace('~\W+~', '-', $slug)) . '"><a href="' . esc_url($p ? get_permalink($p) : $slug) . '"' . $cur . '><span class="g3">' . esc_html($label) . '</span></a></li>';
	}
}
function mm_menu() {
	echo '<ul class="menu">';
	mm_links(array('music' => mm_t('Музыка', 'Music'), 'music-demo' => mm_t('Демо', 'Demo'), 'songs' => mm_t('Песни', 'Songs'), 'video' => mm_t('Видео', 'Video'), 'guestbook' => mm_t('Гостевая', 'Guestbook'), 'contact' => mm_t('Контакты', 'Contact')));
	echo '</ul>';
}
/* ---------- Нижняя строка (на главной стоит над пианино) ---------- */
function mm_foot($c = '') { ?>
<footer class="foot<?php echo $c; ?>"><div class="wrap">
<span>© <?php echo esc_html(wp_date('Y')); ?> Maximilian Music</span>
<nav aria-label="<?php echo mm_t('Ссылки', 'Links'); ?>">
<?php foreach (array('birthday' => mm_t('День рождения', 'Birthday')) as $s => $l) if (($p = get_page_by_path($s)) && $p->post_status === 'publish') echo '<a href="' . esc_url(get_permalink($p)) . '">' . esc_html($l) . '</a>'; ?>
<a href="https://vkvideo.ru/@maximilianmusic"><?php echo mm_t('VK Видео', 'VK Video'); ?></a>
</nav>
</div></footer>
<?php }
/* ---------- Значки в шапке ---------- */
function mm_social() {
	$x = array(
		array('vk', 'https://vk.com/maximilianatlantis', mm_t('ВКонтакте', 'VK'), 'M6.79 7.3H4.05c.13 6.24 3.25 9.99 8.72 9.99h.31v-3.57c2.01.2 3.53 1.67 4.14 3.57h2.84c-.78-2.84-2.83-4.41-4.11-5.01 1.28-.74 3.08-2.54 3.51-4.98h-2.58c-.56 1.98-2.22 3.78-3.8 3.95V7.3H10.5v6.92c-1.6-.4-3.62-2.34-3.71-6.92Z'),
		array('rt', 'https://rutube.ru/channel/25916807/', 'Rutube', 'M4.5 5.5h9.6c2.3 0 3.8 1.5 3.8 3.9v1.2c0 1.900-.9 3.200-2.400 3.700l3 4.700h-3.900l-2.700-4.400H7.900V19H4.500zM7.900 8.500v3.200h5.700c.6 0 .9-.3.900-.9V9.400c0-.6-.3-.9-.9-.9zM20.300 3.200a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z'),
		array('vkv', 'https://vkvideo.ru/@maximilianmusic', mm_t('VK Видео', 'VK Video'), 'M7.200 3.500h9.600c3.400 0 5.200 1.800 5.200 5.200v6.600c0 3.400-1.800 5.200-5.200 5.200H7.200C3.800 20.500 2 18.700 2 15.300V8.700c0-3.400 1.800-5.200 5.200-5.200zM9.700 8.100v7.800c0 .5.500.8.900.5l6-3.900c.4-.3.4-.8 0-1.100l-6-3.800c-.4-.3-.9 0-.9.500z'),
		array('ytb', 'https://www.youtube.com/user/maximilianmusic/videos', 'YouTube', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'),
	);
	$h = '<div class="social">';
	foreach ($x as $s) $h .= '<a class="' . $s[0] . '" href="' . esc_url($s[1]) . '" aria-label="' . esc_attr($s[2]) . '" title="' . esc_attr($s[2]) . '"><svg aria-hidden="true" viewBox="' . ($s[0] === 'vk' ? '3 4 18 17' : '0 0 24 24') . '"><path fill="currentColor" d="' . $s[3] . '"/></svg></a>';
	return $h . '</div>';
}
add_filter('body_class', function ($c) { if (is_page()) $c[] = 's-' . get_post_field('post_name', get_queried_object_id()); return $c; });
