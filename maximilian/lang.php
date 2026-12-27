<?php
if (!defined('ABSPATH')) exit;
/* ---------- Два языка: / — русский, /en/ — английский. Готовые переводы ниже, новые тексты переводятся сами ---------- */
if (!defined('MM_EN')) {
	$mm_u = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/';
	define('MM_EN', !is_admin() && preg_match('~^/en(?=[/?]|$)~', $mm_u));
	if (MM_EN) { $mm_u = substr($mm_u, 3); $_SERVER['REQUEST_URI'] = $mm_u === '' || $mm_u[0] !== '/' ? '/' . $mm_u : $mm_u; }
}
function mm_path() { $p = strtok($_SERVER['REQUEST_URI'], '?'); return $p ? $p : '/'; }
function mm_site() { return preg_replace('~^(https?://[^/]+).*$~', '$1', get_option('home')); }
if (MM_EN) {
	add_filter('home_url', function ($url, $path) {
		if (preg_match('~^/?(?:wp-|en/|\?mm=)~', (string) $path)) return $url;
		return preg_replace('~^(https?://[^/]+)(?=[/?]|$)~', '$1/en', $url);
	}, 10, 2);
	add_filter('redirect_canonical', '__return_false');
}
add_filter('language_attributes', function ($a) { return is_admin() ? $a : preg_replace('~lang="[^"]*"~', 'lang="' . (MM_EN ? 'en' : 'ru') . '"', $a); });
add_action('wp_head', function () {
	if (is_404()) return;
	$b = mm_site(); $p = mm_path();
	echo '<link rel="alternate" hreflang="ru" href="' . esc_url($b . $p) . '"><link rel="alternate" hreflang="en" href="' . esc_url($b . '/en' . $p) . '"><link rel="alternate" hreflang="x-default" href="' . esc_url($b . $p) . "\">\n";
}, 2);
function mm_switch() {
	$b = mm_site(); $p = mm_path();
	return '<div class="lang" role="group" aria-label="' . esc_attr(mm_t('Язык', 'Language')) . '"><a href="' . esc_url($b . $p) . '" lang="ru" hreflang="ru"' . (MM_EN ? '' : ' aria-current="true"') . '>RU</a><a href="' . esc_url($b . '/en' . $p) . '" lang="en" hreflang="en"' . (MM_EN ? ' aria-current="true"' : '') . '>EN</a></div>';
}

function mm_dict() {
	static $d = null;
	if ($d !== null) return $d;
	$en = array(
		'The Power of Music' => 'Сила музыки',
		'Music has evocative and expressive powers. It communicates at the deepest visceral levels of Consciousness.' => 'Музыка пробуждает чувства и выражает то, что не сказать словами. Она обращается к самым глубоким уровням сознания.',
		'Music is a universal language, requiring no translation, no explanation.' => 'Музыка — универсальный язык, ей не нужны ни перевод, ни объяснения.',
		'It affects us all; reaching personal depths – stirring up memories, meaningful associations and stages of life.' => 'Она трогает каждого: доходит до личных глубин, будит воспоминания, важные для нас образы и целые периоды жизни.',
		'In a moment, the beat of music can literally connect to the heartbeat of the Consumer – a moment to be harnessed by The Brand.' => 'В одно мгновение ритм музыки может совпасть с биением сердца слушателя.',
		'The power of music – instant, rewarding, simple.' => 'Сила музыки мгновенна, щедра и проста.',
		'About me' => 'Обо мне',
		'I have created music since the age of thirteen.' => 'Я пишу музыку с тринадцати лет.',
		'I have a passion for composing in genres, which include: Fantasy Trance, Film/TV Scores and Contemporary Classical Music.' => 'Мои любимые жанры: фэнтези-транс, музыка для кино и телевидения, современная классика.',
		'My compositions are created to foster Energies – which alter our mood states from calmness to excitement, to bliss.' => 'Мои композиции рождают энергии, которые меняют состояние: от спокойствия к подъёму и блаженству.',
		'I have completed albums in the following sequence:' => 'Мои альбомы по порядку:',
		'I have also recorded 3 singles and finished 3 full albums with one of my artists. In 2023 I completed my fantasy soundtrack album' => 'Ещё я записал три сингла и три полных альбома с одним из моих исполнителей. В 2023 году я закончил альбом фэнтези-саундтреков',
		'Enjoy my creative sounds; listen to selections on my website; feel free to browse.' => 'Слушайте мою музыку здесь, на сайте, и заглядывайте в любой раздел.',
		'Your Name (required)' => 'Ваше имя (обязательно)', 'Your Email (required)' => 'Ваша почта (обязательно)', 'Subject (required)' => 'Тема (обязательно)', 'Your Message (required)' => 'Сообщение (обязательно)', 'Send' => 'Отправить',
		'This site is protected by reCAPTCHA and the Google' => 'Сайт защищён reCAPTCHA, действуют', 'Privacy Policy' => 'Политика конфиденциальности', 'and' => 'и', 'Terms of Service' => 'Условия использования', 'apply.' => 'Google.',
		'Here you can find 30-second demos of all of my tracks' => 'Здесь собраны 30-секундные отрывки всех моих композиций',
		'Remastered Earlier Works' => 'Ранние работы',
		'9th Fantasy Album – Stellar Eclipse (2023)' => '9-й альбом, Stellar Eclipse (2023)', '8th Fantasy Trance Album – Quantum Touch (2017)' => '8-й альбом, Quantum Touch (2017)', '7th Album – Quasar (2016)' => '7-й альбом, Quasar (2016)', '6th Album – Dao (2010)' => '6-й альбом, Dao (2010)', '5th Album – Dreamlore (2008)' => '5-й альбом, Dreamlore (2008)', '4th Album – Creation (2007)' => '4-й альбом, Creation (2007)', '3rd Album – Love (2006)' => '3-й альбом, Love (2006)', '2nd Album – Time (2005)' => '2-й альбом, Time (2005)', '1st Album – Atmosphere (2004)' => '1-й альбом, Atmosphere (2004)', 'Show 1st Album – Atmosphere (2004)' => '1-й альбом, Atmosphere (2004)',
		'Quantum Touch (Fantasy Trance)' => 'Quantum Touch (фэнтези-транс)', 'Fantasy Trance Music' => 'Фэнтези-транс', 'Fantasy Music' => 'Фэнтези-музыка', 'Songs' => 'Песни', 'Maximilian Production' => 'Maximilian Production',
		'Write a new entry.' => 'Написать в гостевую', 'Question: seventeen plus thirteen' => 'Вопрос: сколько будет семнадцать плюс тринадцать', 'Guestbook list navigation' => 'Страницы гостевой', 'Toggle this metabox.' => 'Открыть меню записи', 'Please wait...' => 'Подождите…', 'Send' => 'Отправить',
		'Thank you for your entry.' => 'Спасибо за вашу запись!', 'We will review it and unlock it in a short while.' => 'Мы посмотрим её и скоро опубликуем.', 'There were errors submitting your guestbook entry.' => 'Запись не отправилась, проверьте отмеченные поля.', 'Loading more...' => 'Загружаю ещё…', 'No more entries.' => 'Записей больше нет.', 'Error' => 'Ошибка', 'Reported' => 'Отправлено',
		'Write a new entry for the Guestbook' => 'Написать в гостевую', 'Hide this form.' => 'Скрыть форму.', 'Name' => 'Имя', 'City' => 'Город', 'Email' => 'Почта', 'Website' => 'Сайт', 'Guestbook entry' => 'Сообщение', 'Do not touch this' => 'Не заполняйте это поле',
		'Warning: This form can only be used if JavaScript is enabled in your browser.' => 'Форма работает, только если в браузере включён JavaScript.', 'Fields marked with * are required.' => 'Поля со звёздочкой обязательны.', "Your E-mail address won't be published." => 'Ваша почта не публикуется.', "It's possible that your entry will only be visible in the guestbook after we reviewed it." => 'Запись может появиться не сразу, а после проверки.', 'We reserve the right to edit, delete, or not publish entries.' => 'Мы можем изменить, удалить или не публиковать запись.',
		'from' => 'из города', 'at' => 'в', 'says:' => 'пишет:', 'Read more' => 'Дальше', 'Collapse' => 'Свернуть', 'Admin Reply' => 'Ответ', 'Submit' => 'Отправить', 'Permalink' => 'Ссылка',
	);
	$ru = array('День Рождения 2021' => 'Birthday 2021', 'День Рождения 2022 – 1 часть' => 'Birthday 2022, part 1', 'День Рождения 2022 – 2 часть' => 'Birthday 2022, part 2', 'День Рождения 2023' => 'Birthday 2023', 'День Рождения 2026' => 'Birthday 2026');
	return $d = array('ru' => $en, 'en' => $ru);
}
/* перевод одного куска текста; незнакомое уходит в очередь и появится переведённым через минуту-другую */
function mm_tr($text, $queue = true) {
	$to = MM_EN ? 'en' : 'ru';
	$raw = html_entity_decode($text, ENT_QUOTES, 'UTF-8');
	$t = trim(preg_replace('~[\s\x{00A0}]+~u', ' ', $raw));
	if ($t === '' || !preg_match('~\p{L}{2}~u', $t)) return $text;
	$d = mm_dict();
	$pre = preg_match('~^\s~u', $raw) ? ' ' : ''; $post = preg_match('~\s$~u', $raw) ? ' ' : '';
	if (isset($d[$to][$t])) return $pre . esc_html($d[$to][$t]) . $post;
	if ($to === 'ru') { /* даты, счётчики и служебные строки */
		$x = mm_ru_date($t); $k = function ($n, $a, $b, $c) { $m = $n % 100; $o = $n % 10; return $n . ' ' . ($m > 10 && $m < 20 ? $c : ($o === 1 ? $a : ($o > 1 && $o < 5 ? $b : $c))); };
		if (preg_match('~^(\d+) entr(?:y|ies)\.?$~', $t, $m)) $x = 'Всего ' . $k((int) $m[1], 'запись', 'записи', 'записей');
		if (preg_match('~^For security reasons we save the IP address (\S+?)\.?$~', $t, $m)) $x = 'Для безопасности мы сохраняем IP-адрес ' . $m[1] . '.';
		if ($x !== $t) return $pre . esc_html($x) . $post;
	}
	$from = preg_match('~\p{Cyrillic}~u', $t) ? 'ru' : 'en';
	if ($from === $to || !$queue || !preg_match('~\p{L}+\s+\p{L}+\s+\p{L}+~u', $t)) return $text;
	static $c = null; if ($c === null) $c = (array) get_option('mm_translations', array());
	$k = $to . md5($t);
	if (isset($c[$k])) return $pre . esc_html($c[$k]) . $post;
	$q = (array) get_option('mm_translate_queue', array());
	if (!isset($q[$k]) && count($q) < 200) { $q[$k] = array($from, $to, $t); update_option('mm_translate_queue', $q, false); }
	if (!wp_next_scheduled('mm_translate')) wp_schedule_single_event(time() + 5, 'mm_translate');
	return $text;
}
function mm_ru_date($t) {
	$m = array('January' => 'января', 'February' => 'февраля', 'March' => 'марта', 'April' => 'апреля', 'May' => 'мая', 'June' => 'июня', 'July' => 'июля', 'August' => 'августа', 'September' => 'сентября', 'October' => 'октября', 'November' => 'ноября', 'December' => 'декабря');
	$l = implode('|', array_keys($m));
	if (preg_match("~^(\\d{1,2})(?:st|nd|rd|th)? ($l),? (\\d{4})(?: at (\\d.*))?$~", $t, $x)) return $x[1] . ' ' . $m[$x[2]] . ' ' . $x[3] . (isset($x[4]) ? ' в ' . $x[4] : '');
	if (preg_match("~^($l) (\\d{1,2})(?:st|nd|rd|th)?, (\\d{4})(?: at (\\d.*))?$~", $t, $x)) return $x[2] . ' ' . $m[$x[1]] . ' ' . $x[3] . (isset($x[4]) ? ' в ' . $x[4] : '');
	return $t;
}
/* ответы форм приходят отдельным запросом: язык берём по странице, с которой писали */
function mm_form_ru() { return !MM_EN && !preg_match('~//[^/]+/en(/|$)~', isset($_SERVER['HTTP_REFERER']) ? (string) $_SERVER['HTTP_REFERER'] : ''); }
add_filter('gettext_gwolle-gb', function ($r, $t) {
	if ((is_admin() && !wp_doing_ajax()) || !mm_form_ru()) return $r;
	$d = mm_dict(); return isset($d['ru'][$t]) ? $d['ru'][$t] : $r;
}, 10, 2);
add_filter('wpcf7_display_message', function ($m, $s) {
	if (is_admin() || !mm_form_ru()) return $m;
	$d = array('mail_sent_ok' => 'Спасибо! Ваше сообщение отправлено.', 'mail_sent_ng' => 'Сообщение не отправилось. Попробуйте, пожалуйста, позже.', 'validation_error' => 'Проверьте поля: где-то есть ошибка.', 'spam' => 'Сообщение не отправилось. Попробуйте, пожалуйста, позже.', 'invalid_required' => 'Заполните это поле.', 'invalid_email' => 'Проверьте адрес почты.', 'invalid_too_long' => 'Слишком длинный текст.', 'invalid_too_short' => 'Слишком короткий текст.');
	return isset($d[$s]) ? $d[$s] : $m;
}, 20, 2);
add_action('mm_translate', function () {
	$q = (array) get_option('mm_translate_queue', array()); $c = (array) get_option('mm_translations', array()); $n = 0;
	foreach ($q as $k => $x) {
		if ($n++ >= 12) break;
		$out = '';
		foreach (preg_split('~(?<=[.!?…])\s+~u', $x[2]) as $p) {
			$r = wp_remote_get('https://api.mymemory.translated.net/get?' . http_build_query(array('q' => mb_substr($p, 0, 480), 'langpair' => $x[0] . '|' . $x[1])), array('timeout' => 12));
			$j = is_wp_error($r) ? null : json_decode(wp_remote_retrieve_body($r), true);
			if (empty($j['responseData']['translatedText']) || (int) $j['responseStatus'] !== 200) { $out = null; break; }
			$out .= ($out === '' ? '' : ' ') . html_entity_decode($j['responseData']['translatedText'], ENT_QUOTES, 'UTF-8');
		}
		if ($out === null) break;
		$c[$k] = $out; unset($q[$k]);
	}
	update_option('mm_translations', $c, false); update_option('mm_translate_queue', $q, false);
	if ($q) wp_schedule_single_event(time() + ($out === null ? 3 * HOUR_IN_SECONDS : 60), 'mm_translate');
});
function mm_tr_html($h, $queue = true) {
	$parts = preg_split('~(<ol class="tracks".*?</ol>|<(script|style|textarea|svg)\b.*?</\2>|<[^>]+>)~isu', $h, -1, PREG_SPLIT_DELIM_CAPTURE);
	if (!$parts) return $h;
	$o = ''; $skip = false;
	foreach ($parts as $p) {
		if ($skip) { $skip = false; continue; }
		if ($p !== '' && $p[0] === '<') {
			if (preg_match('~^<(?:script|style|textarea|svg)\b~i', $p) && preg_match('~</\w+>$~', $p)) $skip = true;
			if (preg_match('~^<input\b~i', $p) && preg_match('~type="(submit|button)"~i', $p)) $p = preg_replace_callback('~value="([^"]*)"~', function ($m) { return 'value="' . trim(mm_tr($m[1], false)) . '"'; }, $p);
			$o .= $p;
		} else $o .= mm_tr($p, $queue);
	}
	return $o;
}
add_filter('the_content', function ($c) {
	if (is_admin() || is_feed() || wp_is_json_request()) return $c;
	$c = preg_replace('~\s*[\(\[]\s*remastered\s*[\)\]]~iu', '', $c);
	$c = mm_tr_html($c, !is_page('guestbook'));
	return MM_EN ? preg_replace('~href="/(?!/|en/|wp-|\?)~', 'href="/en/', $c) : $c;
}, 9999);

/* ---------- Заголовки и описания для поисковиков ---------- */
function mm_seo() {
	static $s = null; if ($s !== null) return $s;
	$n = 'Maximilian Atlantis'; $a = mm_albums(); $id = get_queried_object_id();
	if (is_front_page()) return $s = array(mm_t("$n — фэнтези-музыка, фэнтези-транс, саундтреки", "$n — fantasy music, fantasy trance, soundtracks"), mm_t("Официальный сайт композитора $n: девять альбомов фэнтези-музыки и фэнтези-транса, слушать онлайн полностью.", "Official site of composer $n: nine albums of fantasy music and fantasy trance, listen online in full."));
	if (isset($a[$id])) { $x = $a[$id]; $l = implode(', ', array_slice(wp_list_pluck($x['tracks'], 'title'), 0, 4)); return $s = array(mm_t("{$x['name']} ({$x['year']}) — альбом $n, слушать онлайн", "{$x['name']} ({$x['year']}) — album by $n, listen online"), mm_t("Альбом {$x['name']}, {$x['year']} год, " . mm_genre($x['n']) . ". Слушать онлайн: $l и другие композиции.", "{$x['name']}, album of {$x['year']}, " . mm_genre($x['n']) . ". Listen online: $l and more.")); }
	if (!is_page()) return $s = array('', '');
	$d = array('birthday' => array("Дни рождения — $n", "Birthday — $n", "Поздравления и видео с дней рождения композитора $n.", "Birthday videos and greetings for composer $n."), 'music' => array("Музыка: все альбомы $n, слушать онлайн", "Music: all albums by $n, listen online", 'Все девять альбомов: от Atmosphere (2004) до Stellar Eclipse (2023). Слушать онлайн.', 'All nine albums, from Atmosphere (2004) to Stellar Eclipse (2023). Listen online.'), 'songs' => array("Песни — $n", "Songs — $n", "Песни композитора $n, слушать онлайн.", "Songs by composer $n, listen online."), 'video' => array("Видео: клипы, оркестр, каверы — $n", "Video: clips, orchestra, covers — $n", "Музыкальные видео $n на Рутюбе, YouTube и ВК Видео: Stellar Eclipse, Quantum Touch, песни, каверы, стихи под музыку, игра с оркестром.", "Music videos of $n on Rutube, YouTube and VK Video: Stellar Eclipse, Quantum Touch, songs, covers, poems to music, playing with an orchestra."), 'about' => array("О композиторе $n", "About composer $n", "$n пишет музыку с тринадцати лет: фэнтези-транс, музыка для кино и телевидения, современная классика.", "$n has composed since the age of thirteen: fantasy trance, film and TV scores, contemporary classical music."), 'guestbook' => array("Гостевая — $n", "Guestbook — $n", "Отзывы слушателей о музыке $n.", "What listeners say about the music of $n."), 'contact' => array("Контакты — $n", "Contact — $n", "Написать композитору $n.", "Write to composer $n."), 'music-demo' => array("Демо всех композиций — $n", "Demos of all tracks — $n", "30-секундные отрывки всех композиций $n.", "30-second demos of every track by $n."));
	$k = get_post_field('post_name', $id);
	return $s = isset($d[$k]) ? array(mm_t($d[$k][0], $d[$k][1]), mm_t($d[$k][2], $d[$k][3])) : array('', '');
}
foreach (array('pre_get_document_title', 'aioseo_title') as $mm_f) add_filter($mm_f, function ($t) { if (is_admin()) return $t; $s = mm_seo(); return $s[0] ? $s[0] : $t; }, 20);
add_filter('aioseo_description', function ($t) { if (is_admin()) return $t; $s = mm_seo(); return $s[1] ? $s[1] : $t; }, 20);
/* разметка плагина: язык страницы, полное имя, страницы композитора */
add_filter('aioseo_schema_output', function ($g) {
	if (!is_array($g)) return $g; $l = MM_EN ? 'en' : 'ru';
	foreach ($g as $k => $x) {
		if (isset($x['inLanguage'])) $g[$k]['inLanguage'] = $l; $t = isset($x['@type']) ? $x['@type'] : '';
		if ($t === 'Person') { $g[$k]['name'] = 'Maximilian Atlantis'; $g[$k]['url'] = mm_site() . '/'; $g[$k]['jobTitle'] = mm_t('Композитор', 'Composer'); $g[$k]['sameAs'] = array_map(function ($s) { return $s[1]; }, mm_social_list()); }
		if ($t === 'WebSite') { $g[$k]['name'] = 'Maximilian Music'; $g[$k]['alternateName'] = 'Maximilian Atlantis'; $g[$k]['description'] = mm_t('Фэнтези-музыка композитора Maximilian Atlantis', 'Fantasy music by composer Maximilian Atlantis'); }
	}
	return $g;
}, 20);
add_filter('aioseo_canonical_url', function ($u) { return MM_EN ? mm_site() . '/en' . mm_path() : $u; }, 20);
add_action('wp_head', function () { if (function_exists('aioseo')) return; $s = mm_seo(); if ($s[1]) echo '<meta name="description" content="' . esc_attr($s[1]) . "\">\n"; }, 3);
/* ---------- Поисковики и соцсети: своя картинка у каждого альбома ---------- */
function mm_share($t, $k) {
	$a = mm_albums(); $id = get_queried_object_id(); $u = isset($a[$id]) ? $a[$id]['cover'] : get_template_directory_uri() . '/covers/share.jpg'; $s = mm_seo();
	$t[$k . ':image'] = $u; if ($k === 'og') { unset($t['og:image:secure_url']); $t['og:image:width'] = isset($a[$id]) ? 800 : 1200; $t['og:image:height'] = isset($a[$id]) ? 800 : 630; if (isset($a[$id])) $t['og:type'] = 'music.album'; $t['og:locale'] = MM_EN ? 'en_GB' : 'ru_RU'; }
	if ($s[0]) $t[$k . ':title'] = $s[0]; if ($s[1]) $t[$k . ':description'] = $s[1];
	return $t;
}
add_filter('aioseo_facebook_tags', function ($t) { return is_array($t) ? mm_share($t, 'og') : $t; }, 20);
add_filter('aioseo_twitter_tags', function ($t) { return is_array($t) ? mm_share($t, 'twitter') : $t; }, 20);
/* ---------- Лишнее не грузим: капча и форма только на «Контактах», без смайлов-картинок и старых плееров ---------- */
add_filter('wpcf7_load_js', function ($v) { return is_admin() ? $v : is_page('contact'); });
add_filter('wpcf7_load_css', function ($v) { return is_admin() ? $v : is_page('contact'); });
add_action('wp_enqueue_scripts', function () {
	if (!is_page('contact')) foreach (array('google-recaptcha', 'wpcf7-recaptcha') as $h) wp_dequeue_script($h);
	foreach (array('aioseo/css/src/vue/standalone/blocks/table-of-contents/global.scss', 'classic-theme-styles') as $h) wp_dequeue_style($h);
}, 999);
add_action('init', function () {
	remove_action('wp_head', 'print_emoji_detection_script', 7); remove_action('wp_print_styles', 'print_emoji_styles'); remove_action('wp_enqueue_scripts', 'wp_enqueue_emoji_styles');
	remove_action('wp_head', 'wp_generator'); remove_action('wp_head', 'rsd_link'); remove_action('wp_head', 'wlwmanifest_link'); remove_action('wp_head', 'wp_shortlink_wp_head');
}, 99);
/* метки старых плагинов не показываем, даже когда плагины выключены */
add_action('init', function () { foreach (array('edsanimate_start', 'edsanimate_end', 'edsanimate', 'showhide', 'predefined_album_navigation', 'mp3j', 'mp3t', 'mp3-jplayer', 'playlist-mp3') as $t) if (!shortcode_exists($t)) add_shortcode($t, function ($a, $c = '') { return do_shortcode((string) $c); }); }, 99);
add_filter('the_content', function ($c) { return is_page('about') ? preg_replace('~heartbeat of the Consumer.{1,80}?The Brand\.~su', 'heartbeat of the listener.', $c) : $c; }, 9999);
