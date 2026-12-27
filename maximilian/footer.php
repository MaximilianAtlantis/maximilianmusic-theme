</main>
<?php mm_foot(); ?>
<div class="deck" id="deck">
<section class="dock" aria-label="<?php echo mm_t('Космическое пианино', 'Cosmic piano'); ?>"><canvas class="keys" aria-hidden="true"></canvas><div class="keyspace" title="<?php echo mm_t('Играйте мышью, пальцами или клавишами A–K', 'Play with the mouse, your fingers or keys A–K'); ?>"></div>
<div class="piano" role="group" aria-label="<?php echo mm_t('Звук пианино', 'Piano sound'); ?>"><span class="mode" id="tones"><button type="button" data-tone="piano"><span class="g3"><?php echo mm_t('Пианино', 'Piano'); ?></span></button><button type="button" data-tone="space"><span class="g3"><?php echo mm_t('Космос', 'Space'); ?></span></button><button type="button" data-tone="bell"><span class="g3"><?php echo mm_t('Хрусталь', 'Crystal'); ?></span></button><button type="button" data-tone="organ"><span class="g3"><?php echo mm_t('Орган', 'Organ'); ?></span></button><button type="button" data-tone="harp"><span class="g3"><?php echo mm_t('Арфа', 'Harp'); ?></span></button><button type="button" data-tone="choir"><span class="g3"><?php echo mm_t('Хор', 'Choir'); ?></span></button><button type="button" data-tone="chime"><span class="g3"><?php echo mm_t('Колокола', 'Bells'); ?></span></button><button type="button" data-tone="flute"><span class="g3"><?php echo mm_t('Флейта', 'Flute'); ?></span></button></span><button type="button" class="sounds" aria-expanded="false" aria-controls="tones"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 16 16"><path d="M6 2.200v7.900A2.700 2.700 0 1 0 7.500 12.500V5.300l5-1.200v4.500A2.700 2.700 0 1 0 14 11V1z" fill="url(#gld)"/></svg><span class="g3"><?php echo mm_t('Звуки', 'Sounds'); ?></span></button></div></section>
<div class="bar" id="bar" role="region" aria-label="<?php echo mm_t('Плеер', 'Player'); ?>" hidden>
<canvas class="wave" aria-hidden="true"></canvas><output class="at" aria-hidden="true"></output><input class="seek" type="range" min="0" max="1000" value="0" aria-label="<?php echo mm_t('Перемотка', 'Seek'); ?>">
<div class="wrap">
<button type="button" class="prev" aria-label="<?php echo mm_t('Предыдущий трек', 'Previous track'); ?>"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path d="M2 2h2v12H2zM14 2L5 8l9 6z" fill="url(#gld)"/></svg></button>
<button type="button" class="pp" aria-label="<?php echo mm_t('Играть', 'Play'); ?>"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path d="M3 1l12 7-12 7z" fill="url(#gld)"/></svg></button>
<button type="button" class="next" aria-label="<?php echo mm_t('Следующий трек', 'Next track'); ?>"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16"><path d="M12 2h2v12h-2zM2 2l9 6-9 6z" fill="url(#gld)"/></svg></button>
<img alt="" hidden>
<div class="now"><b></b><a></a></div>
<time></time>
<input class="vol" type="range" min="0" max="100" value="100" aria-label="<?php echo mm_t('Громкость', 'Volume'); ?>">
</div></div>
</div>
<?php wp_footer(); ?>
</body>
</html>
