<?php

declare(strict_types=1);

use Modules\Admin\Models\SystemSetting;

it('renders saved Material UI section cards on the public website', function (): void {
    $pages = SystemSetting::getWebsiteSettings()['pages'];
    $pages[0]['sections_heading'] = 'Material UI highlights';
    $pages[0]['sections_component_library'] = 'material-ui';
    $pages[0]['sections_animation'] = 'rise';
    $pages[0]['sections_transition'] = 'fast';
    $pages[0]['sections'] = [[
        'title' => 'A more connected campus',
        'body' => 'Bring every part of the school day together.',
    ]];
    SystemSetting::set(SystemSetting::WEBSITE_PAGES_KEY, $pages, 'website', 'json');

    visit('/')
        ->assertSee('Material UI highlights')
        ->assertSee('A more connected campus')
        ->assertScript("document.querySelector('.MuiCard-root') !== null")
        ->assertNoJavaScriptErrors();
});

it('renders timeline sections with their saved appearance and marker styles', function (): void {
    $pages = SystemSetting::getWebsiteSettings()['pages'];
    $pages[0]['sections_heading'] = 'Our journey';
    $pages[0]['sections_layout'] = 'timeline';
    $pages[0]['sections_timeline_line_color'] = '#2563eb';
    $pages[0]['sections_timeline_dot_style'] = 'diamond';
    $pages[0]['sections_timeline_appearance'] = 'alternating';
    $pages[0]['sections_exit_animation'] = 'blur';
    $pages[0]['sections'] = [
        [
            'title' => 'First steps',
            'body' => 'A strong start for every learner.',
            'timeline_date' => 'September 2024',
        ],
        [
            'title' => 'Growing together',
            'body' => 'The community builds on each milestone.',
            'timeline_date' => 'Spring 2025',
        ],
    ];
    SystemSetting::set(SystemSetting::WEBSITE_PAGES_KEY, $pages, 'website', 'json');

    visit('/')
        ->assertSee('Our journey')
        ->assertSee('First steps')
        ->assertSee('Growing together')
        ->assertSee('September 2024')
        ->assertSee('Spring 2025')
        ->assertScript("document.querySelector('[data-section-timeline]')?.getAttribute('data-timeline-appearance') === 'alternating'")
        ->assertScript("document.querySelector('[data-section-timeline]')?.getAttribute('data-section-exit-animation') === 'blur'")
        ->assertScript("document.querySelector('[data-section-timeline] [data-timeline-line]')?.style.backgroundColor === 'rgb(37, 99, 235)'")
        ->assertScript("document.querySelector('[data-section-timeline] [data-timeline-progress-line]') !== null")
        ->assertScript("(() => { const items = [...document.querySelectorAll('[data-section-timeline] [data-timeline-item]')]; return items.length === 2 && items[0].getBoundingClientRect().top < items[1].getBoundingClientRect().top; })()")
        ->assertScript("document.querySelectorAll('[data-section-timeline] [data-timeline-marker=diamond]').length === 2")
        ->assertScript("[...document.querySelectorAll('[data-section-timeline] [data-timeline-marker=diamond]')].every((marker) => marker.classList.contains('rounded-sm'))")
        ->assertNoJavaScriptErrors();
});

it('keeps timeline card, minimal, and compact-list images aligned with their content', function (): void {
    foreach (['cards', 'minimal', 'list'] as $appearance) {
        $pages = SystemSetting::getWebsiteSettings()['pages'];
        $pages[0]['sections_heading'] = 'A better timeline';
        $pages[0]['sections_layout'] = 'timeline';
        $pages[0]['sections_timeline_appearance'] = $appearance;
        $pages[0]['sections'] = [[
            'title' => 'A clear milestone',
            'body' => 'Supporting details stay easy to scan beside the image.',
            'timeline_date' => 'Spring 2025',
            'image_url' => '/images/timeline-preview.jpg',
            'image_alt' => 'Timeline milestone preview',
        ]];
        SystemSetting::set(SystemSetting::WEBSITE_PAGES_KEY, $pages, 'website', 'json');

        visit('/')
            ->assertSee('A clear milestone')
            ->assertScript("document.querySelector('[data-section-timeline]')?.getAttribute('data-timeline-appearance') === '{$appearance}'")
            ->assertScript("(() => { const item = document.querySelector('[data-section-timeline] [data-timeline-item]'); const image = item?.querySelector('img'); if (!item || !image) return false; const itemBounds = item.getBoundingClientRect(); const imageBounds = image.getBoundingClientRect(); return imageBounds.height <= 192 && (window.innerWidth < 640 || (getComputedStyle(item).flexDirection === 'row' && imageBounds.width < itemBounds.width * 0.6)); })()")
            ->assertNoJavaScriptErrors();
    }
});
