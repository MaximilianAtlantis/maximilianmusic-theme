<?php get_header(); ?>
<section class="wrap sec first demo"><h1><?php echo mm_t('Такой страницы нет', 'Page not found'); ?></h1><p class="dim"><?php echo mm_t('Зато есть девять альбомов. Выберите любой.', 'But there are nine albums. Choose any.'); ?></p>
<?php mm_orbit(mm_albums()); ?></section>
<?php get_footer();
