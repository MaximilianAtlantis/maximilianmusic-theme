<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.classList.add('js')</script>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div class="space" aria-hidden="true"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/img/nebula.jpg" alt=""><canvas id="sky"></canvas></div>
<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<linearGradient id="gld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6C4"/><stop offset=".34" stop-color="#FFCB45"/><stop offset=".56" stop-color="#C87A12"/><stop offset=".74" stop-color="#FFD766"/><stop offset="1" stop-color="#8E4F0A"/></linearGradient>
<filter id="gold3d" x="-6%" y="-18%" width="112%" height="146%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="1.15" result="b"/>
<feDiffuseLighting in="b" surfaceScale="3.4" diffuseConstant="1.25" lighting-color="#FFF3D2" result="d"><feDistantLight azimuth="238" elevation="46"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.12" k2=".16" k3="0" k4="0" result="c"/>
<feSpecularLighting in="b" surfaceScale="4.2" specularConstant="1.15" specularExponent="20" lighting-color="#FFF9DC" result="s"><feDistantLight azimuth="236" elevation="50"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="c" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0" result="g"/>
<feComposite in="g" in2="SourceAlpha" operator="in" result="g2"/>
<feMorphology in="SourceAlpha" operator="dilate" radius=".9" result="o"/><feFlood flood-color="#3A1C02"/><feComposite in2="o" operator="in" result="ol"/>
<feGaussianBlur in="o" stdDeviation="1.6"/><feOffset dy="2.5" result="sh"/><feFlood flood-color="#000312" flood-opacity=".85"/><feComposite in2="sh" operator="in" result="shd"/>
<feMerge><feMergeNode in="shd"/><feMergeNode in="ol"/><feMergeNode in="g2"/></feMerge></filter>
<filter id="gold3s" x="-6%" y="-18%" width="112%" height="146%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation=".75" result="b"/>
<feDiffuseLighting in="b" surfaceScale="1.7" diffuseConstant="1.38" lighting-color="#FFF3D2" result="d"><feDistantLight azimuth="238" elevation="46"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.12" k2=".16" k3="0" k4="0" result="c"/>
<feSpecularLighting in="b" surfaceScale="2" specularConstant=".8" specularExponent="20" lighting-color="#FFF9DC" result="s"><feDistantLight azimuth="236" elevation="50"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="c" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0" result="g"/>
<feComposite in="g" in2="SourceAlpha" operator="in" result="g2"/>
<feMorphology in="SourceAlpha" operator="dilate" radius=".6" result="o"/><feFlood flood-color="#3A1C02"/><feComposite in2="o" operator="in" result="ol"/>
<feGaussianBlur in="o" stdDeviation="1.6"/><feOffset dy="2.5" result="sh"/><feFlood flood-color="#000312" flood-opacity=".85"/><feComposite in2="sh" operator="in" result="shd"/>
<feMerge><feMergeNode in="shd"/><feMergeNode in="ol"/><feMergeNode in="g2"/></feMerge></filter></defs></svg>
<a class="skip" href="#main"><?php echo mm_t('К содержанию', 'Skip to content'); ?></a>
<header class="top"><div class="wrap">
<?php echo mm_social() . mm_switch(); ?>
<a class="logo" href="<?php echo esc_url(home_url('/')); ?>"><img class="me" src="<?php echo esc_url(content_url('uploads/2026/04/Maximilian-2026.png')); ?>" width="295" height="296" alt=""><span class="name"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/covers/logo.svg" width="1000" height="118" alt="Maximilian Atlantis"></span><span class="star7"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/covers/stellar-m.webp" width="420" height="420" alt=""><i aria-hidden="true" style="--m:url(<?php echo esc_url(get_template_directory_uri()); ?>/covers/stellar-m.webp)"></i></span></a>
<button type="button" class="burger" aria-expanded="false" aria-controls="mnav"><span class="g3"><?php echo mm_t('Меню', 'Menu'); ?></span></button>
</div>
<nav class="mnav" id="mnav" aria-label="<?php echo mm_t('Меню', 'Menu'); ?>"><?php wp_nav_menu(array('theme_location' => 'main', 'container' => false, 'menu_class' => 'menu', 'depth' => 1, 'link_before' => '<span class="g3">', 'link_after' => '</span>', 'fallback_cb' => 'mm_menu')); ?></nav></header>
<main id="main">
