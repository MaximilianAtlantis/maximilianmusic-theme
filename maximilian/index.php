<?php get_header(); ?>
<section class="wrap page-body"><?php if (!is_singular()) : ?><h1><?php echo is_404() ? mm_t('Страница не найдена', 'Page not found') : (is_search() ? mm_t('Поиск', 'Search') : wp_kses_post(get_the_archive_title())); ?></h1><?php endif; ?>
<?php if (have_posts()) : while (have_posts()) : the_post(); if (is_singular()) : ?><h1><?php the_title(); ?></h1><div class="entry"><?php the_content(); ?></div><?php else : ?><h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2><?php the_excerpt(); endif; endwhile; the_posts_pagination(); else : ?>
<p><?php echo mm_t('Здесь ничего нет. Начните с альбомов:', 'Nothing here. Start with the albums:'); ?></p><div class="grid"><?php foreach (array_slice(mm_albums(), 0, 4) as $a) echo mm_card($a); ?></div><?php endif; ?></section>
<?php get_footer();
