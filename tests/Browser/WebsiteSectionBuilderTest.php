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
        ->assertScript("document.querySelector('.MuiCard-root') !== null");
});
