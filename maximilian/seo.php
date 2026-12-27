<?php
/* Старые адреса, которые помнят поисковики, robots.txt и карта сайта */
if (!defined('ABSPATH')) exit;
function mm_old_url($p) {
	$q = trim($p, '/'); $ru = preg_match('~^ru(/|$)~', $q); if ($ru) $q = trim(substr($q, 2), '/');
	$m = array('new-album-stellar-eclipse' => 'music/09-stellar-eclipse', 'new-album-quantum-touch' => 'music/08-quantum-touch', 'quasar' => 'music/07-quasar', 'portfolio' => 'video', 'guestbook-old' => 'guestbook', 'guestbook-old-off' => 'guestbook', 'discography' => 'music', 'music-backup' => 'music', 'home' => '');
	if (isset($m[$q])) return $m[$q] === '' ? '/' : '/' . $m[$q] . '/';
	if (preg_match('~^(category|tag|author|20\d\d)(/|$)~', $q)) return '/music/';
	if (!$ru) return '';
	if ($q === '') return '/';
	$x = get_page_by_path($q); return $x && $x->post_status === 'publish' ? '/' . $q . '/' : '';
}
add_action('template_redirect', function () {
	if (is_admin() || is_preview()) return; $p = mm_path(); $t = '';
	if (is_feed()) $t = is_singular() ? wp_make_link_relative(get_permalink()) : '/';
	elseif (MM_EN ? preg_match('~^(/en)?/home/?$~', $p) : (is_404() || preg_match('~^/(ru|home|category|tag|author)(/|$)~', $p))) $t = mm_old_url(preg_replace('~^/en(?=/)~', '', $p));
	if ($t !== '' && $t !== $p) { wp_redirect(mm_site() . (MM_EN ? '/en' : '') . $t, 301); exit; }
	if (is_404() && preg_match('~^/(ru/)?vpn/?$~', $p)) status_header(410);
}, 0);
remove_action('wp_head', 'feed_links', 2); remove_action('wp_head', 'feed_links_extra', 3); remove_action('wp_head', 'rest_output_link_wp_head', 10); remove_action('wp_head', 'wp_oembed_add_discovery_links'); remove_action('template_redirect', 'rest_output_link_header', 11);
add_filter('robots_txt', function ($t) {
	$t = preg_replace('~^Sitemap:.*sitemap\.rss\s*$~mi', '', $t);
	return preg_replace('~^(Disallow: /wp-admin/)\s*$~mi', "$1\nDisallow: /wp-json/\nDisallow: /*?s=\nDisallow: /*?mm=\nClean-param: entry_id /guestbook/", $t, 1);
}, 99999);
/* карта сайта: рядом с русской страницей английская, дата не старше последнего обновления сайта */
add_filter('aioseo_sitemap_posts', function ($e) {
	if (!is_array($e)) return $e; $s = mm_site(); $d = gmdate('c', (int) filemtime(__FILE__)); $r = array();
	foreach ($e as $x) {
		if (!is_array($x) || empty($x['loc'])) { $r[] = $x; continue; }
		if (empty($x['lastmod']) || strtotime($x['lastmod']) < strtotime($d)) $x['lastmod'] = $d; $r[] = $x;
		if (strpos($x['loc'], $s . '/') === 0 && strpos($x['loc'], $s . '/en/') !== 0) { $y = $x; $y['loc'] = $s . '/en' . substr($x['loc'], strlen($s)); $r[] = $y; }
	}
	return $r;
}, 20);
