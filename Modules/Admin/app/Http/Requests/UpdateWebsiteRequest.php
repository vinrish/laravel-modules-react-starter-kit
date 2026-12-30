<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;
use Modules\Admin\Http\Controllers\WebsiteController;

final class UpdateWebsiteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', WebsiteController::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $imageUrlRules = ['nullable', 'string', 'max:2048', static function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value)) {
                return;
            }

            $hasUnsafeCharacters = str_contains($value, '\\') || preg_match('/[\x00-\x20\x7f]/', $value);
            $isRelativePath = str_starts_with($value, '/') && ! str_starts_with($value, '//');
            $isHttpUrl = preg_match('~\Ahttps?://~i', $value) && filter_var($value, FILTER_VALIDATE_URL);

            if ($hasUnsafeCharacters || (! $isRelativePath && ! $isHttpUrl)) {
                $fail('The :attribute must be a valid HTTP(S) URL or an application-relative path.');
            }
        }];

        return [
            'site_name' => ['required', 'string', 'max:80'],
            'site_tagline' => ['required', 'string', 'max:160'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:40'],
            'pages' => ['required', 'array', 'min:1', 'max:20'],
            'pages.*' => ['required', 'array:slug,label,eyebrow,title,description,body,body_heading,sections_heading,sections_theme,sections_layout,sections_animation,sections_exit_animation,sections_hover_effect,sections_transition,sections_component_library,sections_list_scroll_effect,sections_timeline_line_color,sections_timeline_dot_style,sections_timeline_appearance,sections,additional_section_groups,cta_label,cta_url,show_in_navigation,image_url,image_alt'],
            'pages.*.slug' => ['required', 'string', 'max:50', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', 'distinct'],
            'pages.*.label' => ['required', 'string', 'max:50'],
            'pages.*.eyebrow' => ['required', 'string', 'max:80'],
            'pages.*.title' => ['required', 'string', 'max:140'],
            'pages.*.description' => ['required', 'string', 'max:600'],
            'pages.*.body' => ['nullable', 'string', 'max:3000'],
            'pages.*.body_heading' => ['nullable', 'string', 'max:120'],
            'pages.*.sections_heading' => ['nullable', 'string', 'max:120'],
            'pages.*.sections_theme' => ['nullable', 'string', 'in:default,primary,ocean,forest,violet,sunset'],
            'pages.*.sections_layout' => ['nullable', 'string', 'in:cards,carousel,list,timeline'],
            'pages.*.sections_animation' => ['nullable', 'string', 'in:none,fade,rise,zoom,slide,blur'],
            'pages.*.sections_exit_animation' => ['nullable', 'string', 'in:none,fade,slide,shrink,blur'],
            'pages.*.sections_hover_effect' => ['nullable', 'string', 'in:none,lift,scale,glow'],
            'pages.*.sections_transition' => ['nullable', 'string', 'in:fast,normal,slow'],
            'pages.*.sections_component_library' => ['nullable', 'string', 'in:built-in,material-ui'],
            'pages.*.sections_list_scroll_effect' => ['nullable', 'string', 'in:none,stack-zoom'],
            'pages.*.sections_timeline_line_color' => ['nullable', 'string', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'pages.*.sections_timeline_dot_style' => ['nullable', 'string', 'in:solid,ring,diamond'],
            'pages.*.sections_timeline_appearance' => ['nullable', 'string', 'in:cards,minimal,list,alternating'],
            'pages.*.image_url' => $imageUrlRules,
            'pages.*.image_alt' => ['nullable', 'string', 'max:255'],
            'pages.*.sections' => ['present', 'array', 'max:12'],
            'pages.*.sections.*' => ['required', 'array:title,body,timeline_date,image_url,image_alt'],
            'pages.*.sections.*.title' => ['required', 'string', 'max:120'],
            'pages.*.sections.*.body' => ['required', 'string', 'max:800'],
            'pages.*.sections.*.timeline_date' => ['nullable', 'string', 'max:80'],
            'pages.*.sections.*.image_url' => $imageUrlRules,
            'pages.*.sections.*.image_alt' => ['nullable', 'string', 'max:255'],
            'pages.*.additional_section_groups' => ['sometimes', 'array', 'max:8'],
            'pages.*.additional_section_groups.*' => ['required', 'array:heading,theme,layout,animation,exit_animation,hover_effect,transition,component_library,list_scroll_effect,timeline_line_color,timeline_dot_style,timeline_appearance,sections'],
            'pages.*.additional_section_groups.*.heading' => ['required', 'string', 'max:120'],
            'pages.*.additional_section_groups.*.theme' => ['nullable', 'string', 'in:default,primary,ocean,forest,violet,sunset'],
            'pages.*.additional_section_groups.*.layout' => ['nullable', 'string', 'in:cards,carousel,list,timeline'],
            'pages.*.additional_section_groups.*.animation' => ['nullable', 'string', 'in:none,fade,rise,zoom,slide,blur'],
            'pages.*.additional_section_groups.*.exit_animation' => ['nullable', 'string', 'in:none,fade,slide,shrink,blur'],
            'pages.*.additional_section_groups.*.hover_effect' => ['nullable', 'string', 'in:none,lift,scale,glow'],
            'pages.*.additional_section_groups.*.transition' => ['nullable', 'string', 'in:fast,normal,slow'],
            'pages.*.additional_section_groups.*.component_library' => ['nullable', 'string', 'in:built-in,material-ui'],
            'pages.*.additional_section_groups.*.list_scroll_effect' => ['nullable', 'string', 'in:none,stack-zoom'],
            'pages.*.additional_section_groups.*.timeline_line_color' => ['nullable', 'string', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'pages.*.additional_section_groups.*.timeline_dot_style' => ['nullable', 'string', 'in:solid,ring,diamond'],
            'pages.*.additional_section_groups.*.timeline_appearance' => ['nullable', 'string', 'in:cards,minimal,list,alternating'],
            'pages.*.additional_section_groups.*.sections' => ['present', 'array', 'max:12'],
            'pages.*.additional_section_groups.*.sections.*' => ['required', 'array:title,body,timeline_date,image_url,image_alt'],
            'pages.*.additional_section_groups.*.sections.*.title' => ['required', 'string', 'max:120'],
            'pages.*.additional_section_groups.*.sections.*.body' => ['required', 'string', 'max:800'],
            'pages.*.additional_section_groups.*.sections.*.timeline_date' => ['nullable', 'string', 'max:80'],
            'pages.*.additional_section_groups.*.sections.*.image_url' => $imageUrlRules,
            'pages.*.additional_section_groups.*.sections.*.image_alt' => ['nullable', 'string', 'max:255'],
            'pages.*.cta_label' => ['required', 'string', 'max:60'],
            'pages.*.cta_url' => ['required', 'string', 'max:160', 'regex:/\A\/(?!\/)[a-zA-Z0-9\/_-]*\z/'],
            'pages.*.show_in_navigation' => ['required', 'boolean'],
        ];
    }

    /**
     * Validate the website-level page invariants after the field rules pass.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $pages = $this->input('pages');

            if (! is_array($pages)) {
                return;
            }

            $hasHomePage = collect($pages)->contains(
                static fn (mixed $page): bool => is_array($page) && ($page['slug'] ?? null) === 'home'
            );

            if (! $hasHomePage) {
                $validator->errors()->add('pages', 'A home page is required.');
            }
        }];
    }
}
