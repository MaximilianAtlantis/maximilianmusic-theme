<?php
get_header();
the_post();
$all = mm_albums();
$id = get_the_ID();
$slug = get_post_field('post_name', $id);
if (isset($all[$id])) :
	$a = $all[$id]; ?>
<article class="wrap album">
<div class="pic"><?php echo mm_cover($a, false, mm_t('Обложка альбома ', 'Album cover: ') . $a['name']); ?>
<?php echo mm_shop($a['shop']); ?></div>
<div class="txt"><?php $dp = $a['demo'] && isset($_GET['demo']) ? get_page_by_path('music-demo') : null; ?><a href="<?php echo esc_url(get_permalink($dp ? $dp : wp_get_post_parent_id($id))); ?>" class="back"><?php echo $dp ? mm_t('Все демо', 'All demos') : mm_t('Все альбомы', 'All albums'); ?></a>
<h1 class="olde"><?php echo esc_html($a['name']); ?></h1>
<p class="meta"><span class="g3"><?php echo esc_html($a['year'] . ', ' . mm_genre($a['n']) . ', ' . mm_t('треков: ', 'tracks: ') . count($a['tracks'])); ?></span></p>
<?php if ($a['text']) echo wpautop(esc_html($a['text'])); ?>
<?php if ($a['demo']) : ?><div class="mode" role="group" aria-label="<?php echo mm_t('Что слушать', 'What to play'); ?>"><button type="button" data-mode="src" aria-pressed="<?php echo isset($_GET['demo']) ? 'false' : 'true'; ?>"><span class="g3"><?php echo mm_t('Полные треки', 'Full tracks'); ?></span></button><button type="button" data-mode="demo" aria-pressed="<?php echo isset($_GET['demo']) ? 'true' : 'false'; ?>"><span class="g3"><?php echo mm_t('Демо', 'Demo'); ?></span></button></div><?php endif; ?>
<?php echo mm_tracklist($a['tracks'], $a + array('album' => $a['name'])); ?></div>
</article>
<section class="wrap sec"><h2><?php echo mm_t('Другие альбомы', 'More albums'); ?></h2><div class="grid"><?php unset($all[$id]); foreach (array_slice($all, 0, 4) as $x) echo mm_card($x); ?></div></section>
<?php elseif ($slug === 'music' && $all) : ?>
<section class="wrap page-body"><h1><?php echo mm_t('Музыка', 'Music'); ?></h1><div class="grid"><?php foreach ($all as $x) echo mm_card($x); ?></div></section>
<?php elseif ($slug === 'music-demo' && ($dm = array_filter($all, function ($x) { return !empty($x['demo']); }))) : ?>
<section class="wrap sec first demo" id="albums"><h1><?php echo mm_t('Демо', 'Demo'); ?></h1><p class="dim"><?php echo mm_t('По 30 секунд из каждого трека. Выберите альбом.', '30 seconds of every track. Choose an album.'); ?></p>
<?php mm_orbit($dm, true); ?></section>
<?php else : ?>
<article class="wrap page-body"><h1><?php echo esc_html($slug === 'new-album-stellar-eclipse' ? get_the_title() : mm_name($slug, get_the_title())); ?></h1><div class="entry<?php if (in_array($slug, array('video', 'guestbook'), true)) echo ' wide'; ?>"><?php if ($slug === 'contact') { $m = antispambot('maximilianatlantis@gmail.com'); echo '<p class="mailto"><a href="mailto:' . $m . '"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="url(#gld)" d="M3 5.5h18a1 1 0 0 1 1 1v.7l-10 6.3L2 7.2v-.7a1 1 0 0 1 1-1zM2 9.4l9.500 6a1 1 0 0 0 1 0l9.500-6v8.100a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/></svg><span>' . $m . '</span></a></p>'; } if ($slug === 'video') echo mm_cinema(); else the_content(); ?></div>
<?php if (comments_open() || get_comments_number()) comments_template(); ?></article>
<?php endif;
get_footer();
