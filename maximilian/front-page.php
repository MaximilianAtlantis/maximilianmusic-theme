<?php get_header(); $all = mm_albums(); $new = reset($all); ?>
<h1 class="sr">Maximilian Atlantis</h1>
<?php if ($new) : ?>
<section class="wrap sec first" id="albums"><h2 class="sr"><?php echo mm_t('Альбомы', 'Albums'); ?></h2>
<p class="intro"><?php echo mm_t('Музыка пробуждает чувства и выражает то, что не сказать словами. Она обращается к самым глубоким уровням сознания. Музыка — универсальный язык, ей не нужны ни перевод, ни объяснения. Она трогает каждого: доходит до личных глубин, будит воспоминания, важные для нас образы и целые периоды жизни.', 'Music has evocative and expressive powers. It communicates at the deepest levels of consciousness. Music is a universal language, requiring no translation, no explanation. It affects us all, reaching personal depths, stirring up memories, meaningful associations and stages of life.'); ?></p>
<?php mm_orbit($all); ?></section>
<div class="ticker"><div><?php for ($i = 0; $i < 4; $i++) foreach ($all as $a) echo '<a href="' . esc_url($a['url']) . '"' . ($i ? ' tabindex="-1" aria-hidden="true"' : '') . '>' . esc_html($a['name']) . '</a>'; ?></div></div>
<section class="wrap sec"><div class="split">
<div class="pic"><a href="<?php echo esc_url($new['url']); ?>"><?php echo mm_cover($new); ?></a><?php echo mm_shop($new['shop']); ?></div>
<div class="txt"><h2 class="olde"><?php echo esc_html($new['name']); ?></h2>
<p class="meta"><span class="g3"><?php echo esc_html($new['year'] . ', ' . mm_genre($new['n']) . ', ' . mm_t('треков: ', 'tracks: ') . count($new['tracks'])); ?></span></p>
<?php echo mm_tracklist($new['tracks'], array('album' => $new['name'], 'cover' => $new['cover'], 'url' => $new['url'])); ?></div>
</div></section>
<?php endif; $v = preg_split('~\s+~', trim(mm_opt('videos')), -1, PREG_SPLIT_NO_EMPTY); if ($v) : ?>
<section class="wrap sec"><h2><?php echo mm_t('Видео', 'Video'); ?></h2><div class="vids"><?php foreach ($v as $id) echo mm_yt($id); ?></div></section>
<?php endif; ?>
<?php mm_foot(' up'); ?>
<?php get_footer();
