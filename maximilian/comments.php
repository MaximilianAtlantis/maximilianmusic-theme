<?php if (post_password_required()) return; ?>
<section class="comments" id="comments"><?php if (have_comments()) : ?><h2><?php echo mm_t('Комментарии', 'Comments'); ?></h2><ol class="commentlist"><?php wp_list_comments(array('avatar_size' => 0, 'style' => 'ol')); ?></ol><?php the_comments_navigation(); endif; ?><div class="entry"><?php comment_form(); ?></div></section>
