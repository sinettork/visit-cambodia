<?php
/**
 * Theme Name: Visit Cambodia — Full Site
 * Preserve and serve the original Astro site build at the existing /en and /km URLs.
 */

if (!defined('ABSPATH')) {
    exit;
}

function visit_cambodia_register_routes() {
    add_rewrite_rule('^(_astro|images|fonts)/(.+)$', 'index.php?vc_mirror_asset=$matches[1]/$matches[2]', 'top');
    add_rewrite_rule('^(en|km)(?:/(.*))?/?$', 'index.php?vc_mirror_route=$matches[1]/$matches[2]', 'top');
}
add_action('init', 'visit_cambodia_register_routes');

function visit_cambodia_query_vars($vars) {
    $vars[] = 'vc_mirror_asset';
    $vars[] = 'vc_mirror_route';
    return $vars;
}
add_filter('query_vars', 'visit_cambodia_query_vars');

function visit_cambodia_serve_file($relative_path) {
    $base = realpath(get_theme_file_path('static'));
    if (!$base || !$relative_path) {
        return false;
    }

    $candidate = realpath($base . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relative_path));
    if (!$candidate || strpos($candidate, $base . DIRECTORY_SEPARATOR) !== 0 || !is_file($candidate)) {
        return false;
    }

    $types = array(
        'css' => 'text/css; charset=utf-8',
        'js' => 'text/javascript; charset=utf-8',
        'mjs' => 'text/javascript; charset=utf-8',
        'json' => 'application/json; charset=utf-8',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'svg' => 'image/svg+xml',
        'webp' => 'image/webp',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
    );
    $extension = strtolower(pathinfo($candidate, PATHINFO_EXTENSION));
    $content_type = isset($types[$extension]) ? $types[$extension] : 'application/octet-stream';

    status_header(200);
    header('Content-Type: ' . $content_type);
    header('Content-Length: ' . filesize($candidate));
    header('Cache-Control: public, max-age=86400');
    readfile($candidate);
    exit;
}

function visit_cambodia_serve_mirror() {
    $asset = get_query_var('vc_mirror_asset');
    if ($asset) {
        if (!visit_cambodia_serve_file($asset)) {
            status_header(404);
        }
        exit;
    }

    $route = get_query_var('vc_mirror_route');
    $request_path = isset($_SERVER['REQUEST_URI']) ? parse_url(wp_unslash($_SERVER['REQUEST_URI']), PHP_URL_PATH) : '/';
    $home_path = parse_url(home_url('/'), PHP_URL_PATH);
    $home_path = rtrim(is_string($home_path) ? $home_path : '', '/');
    if ($home_path !== '' && strpos($request_path, $home_path . '/') === 0) {
        $request_path = substr($request_path, strlen($home_path));
    }

    if (!$route && ($request_path === '/' || $request_path === '')) {
        $route = 'en';
    }
    if (!$route) {
        return;
    }

    $route = trim(str_replace('\\', '/', wp_unslash($route)), '/');
    if (!preg_match('#^(en|km)(?:/[a-zA-Z0-9._/-]*)?$#', $route)) {
        status_header(404);
        exit;
    }

    if (!visit_cambodia_serve_file($route . '/index.html')) {
        status_header(404);
        exit;
    }
}
add_action('template_redirect', 'visit_cambodia_serve_mirror', 0);

function visit_cambodia_flush_routes() {
    visit_cambodia_register_routes();
    flush_rewrite_rules();
}
add_action('after_switch_theme', 'visit_cambodia_flush_routes');
add_action('switch_theme', 'visit_cambodia_flush_routes');


