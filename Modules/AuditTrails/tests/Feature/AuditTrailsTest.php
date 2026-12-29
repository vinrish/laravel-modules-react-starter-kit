<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;
use Spatie\Activitylog\Models\Activity;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole(RoleName::Admin->value);
});

test('guests are redirected to login from the audit trail', function (): void {
    $this->get('/admin/audit-trails')->assertRedirect('/login');
});

test('non-admin users are forbidden from the audit trail', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->get('/admin/audit-trails')
        ->assertForbidden();
});

test('admins can view a paginated audit trail with actor details', function (): void {
    $this->withoutVite();
    $this->actingAs($this->admin);

    activity()
        ->causedBy($this->admin)
        ->event('updated')
        ->withChanges([
            'attributes' => ['name' => 'Updated Name'],
            'old' => ['name' => 'Original Name'],
        ])
        ->log('updated');

    $this->get('/admin/audit-trails')->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->component('AuditTrails/Index', false)
        ->has('activities.data', 2)
        ->where('activities.data.0.description', 'updated')
        ->where('activities.data.0.causer.name', $this->admin->name)
    );
});

test('admins can view an audit record with its before and after values', function (): void {
    $this->withoutVite();
    $this->actingAs($this->admin);

    SystemSetting::set('theme', 'dark');
    SystemSetting::set('theme', 'light');

    $activity = Activity::query()
        ->where('subject_type', SystemSetting::class)
        ->where('subject_id', 'theme')
        ->where('event', 'updated')
        ->firstOrFail();

    $this->get('/admin/audit-trails/'.$activity->getKey().'?event=updated&page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('AuditTrails/Show', false)
            ->where('activity.id', $activity->getKey())
            ->where('activity.description', 'updated')
            ->where('activity.subject_id', 'theme')
            ->where('activity.causer.name', $this->admin->name)
            ->where('activity.attribute_changes.old.value', 'dark')
            ->where('activity.attribute_changes.attributes.value', 'light')
            ->where('backUrl', route('admin.audittrails.index', ['event' => 'updated', 'page' => 2]))
        );
});

test('audit records remain viewable after their actor and subject are deleted', function (): void {
    $this->withoutVite();
    $actor = User::factory()->create();
    $subject = User::factory()->create(['name' => 'Deleted audit subject']);
    $this->actingAs($actor);

    $subject->delete();

    $activity = Activity::query()
        ->where('subject_type', User::class)
        ->where('subject_id', $subject->id)
        ->where('event', 'deleted')
        ->firstOrFail();
    $actor->delete();

    $this->actingAs($this->admin)
        ->get('/admin/audit-trails/'.$activity->getKey())
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('AuditTrails/Show', false)
            ->where('activity.causer', null)
            ->where('activity.subject_type', User::class)
            ->where('activity.subject_id', $subject->id)
            ->where('activity.attribute_changes.old.name', 'Deleted audit subject')
        );
});

test('guests are redirected from an audit record', function (): void {
    $activity = Activity::query()->create([
        'description' => 'system event',
    ]);

    $this->get('/admin/audit-trails/'.$activity->getKey())
        ->assertRedirect('/login');
});

test('non-admin users are forbidden from viewing an audit record', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $activity = Activity::query()->create([
        'description' => 'system event',
    ]);

    $this->actingAs($teacher)
        ->get('/admin/audit-trails/'.$activity->getKey())
        ->assertForbidden();
});

test('missing audit records return not found', function (): void {
    $this->actingAs($this->admin)
        ->get('/admin/audit-trails/999999')
        ->assertNotFound();
});

test('system events without field changes can be viewed', function (): void {
    $this->withoutVite();
    $this->actingAs($this->admin);
    activity()->log('system event');
    $activity = Activity::query()
        ->where('description', 'system event')
        ->firstOrFail();

    $this->get('/admin/audit-trails/'.$activity->getKey())
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('AuditTrails/Show', false)
            ->where('activity.attribute_changes', [])
            ->where('activity.subject_type', null)
            ->where('activity.causer.name', $this->admin->name)
        );
});

test('successive user changes retain each before and after value with UUID subjects', function (): void {
    $this->actingAs($this->admin);
    $user = User::factory()->create([
        'name' => 'Original Name',
        'email' => 'original@example.test',
    ]);

    $user->update(['name' => 'Updated Name']);
    $user->update(['email' => 'updated@example.test']);

    $activities = Activity::query()
        ->with('subject')
        ->where('subject_type', User::class)
        ->where('subject_id', $user->id)
        ->orderBy('id')
        ->get();

    expect($activities)->toHaveCount(3)
        ->and($activities[1]->attribute_changes->get('attributes'))->toBe(['name' => 'Updated Name'])
        ->and($activities[1]->attribute_changes->get('old'))->toBe(['name' => 'Original Name'])
        ->and($activities[2]->attribute_changes->get('attributes'))->toBe(['email' => 'updated@example.test'])
        ->and($activities[2]->attribute_changes->get('old'))->toBe(['email' => 'original@example.test']);
});

test('user activity never stores passwords or remember tokens', function (): void {
    $user = User::factory()->create(['password' => 'sensitive-password']);
    $user->forceFill(['remember_token' => 'sensitive-token'])->save();

    $activityChanges = Activity::query()
        ->where('subject_type', User::class)
        ->where('subject_id', $user->id)
        ->get()
        ->toJson();

    expect($activityChanges)
        ->not->toContain('password')
        ->not->toContain('sensitive-password')
        ->not->toContain('remember_token')
        ->not->toContain('sensitive-token');
});

test('system settings retain safe value diffs but redact values for unknown keys', function (): void {
    $this->actingAs($this->admin);

    SystemSetting::set('theme', 'dark');
    SystemSetting::set('theme', 'light');
    SystemSetting::set('api_secret', 'sensitive-value');

    $themeActivities = Activity::query()
        ->where('subject_type', SystemSetting::class)
        ->where('subject_id', 'theme')
        ->orderBy('id')
        ->get();
    $secretActivity = Activity::query()
        ->where('subject_type', SystemSetting::class)
        ->where('subject_id', 'api_secret')
        ->firstOrFail();

    expect($themeActivities)->toHaveCount(2)
        ->and($themeActivities[1]->attribute_changes->get('attributes'))->toBe(['value' => 'light'])
        ->and($themeActivities[1]->attribute_changes->get('old'))->toBe(['value' => 'dark'])
        ->and($secretActivity->attribute_changes->get('attributes'))->not->toHaveKey('value')
        ->and($secretActivity->attribute_changes->toJson())->not->toContain('sensitive-value');
});

test('whitelisted IP access timestamps do not create audit entries', function (): void {
    $ip = WhitelistedIp::query()->create([
        'ip_address' => '192.0.2.10',
        'label' => 'Office',
        'is_active' => true,
    ]);

    $ip->update(['last_accessed_at' => now()->addMinute()]);

    expect(Activity::query()
        ->where('subject_type', WhitelistedIp::class)
        ->where('subject_id', $ip->id)
        ->count())->toBe(1);
});

test('identical setting updates do not add empty audit entries', function (): void {
    SystemSetting::set('theme', 'dark');
    SystemSetting::set('theme', 'dark');

    expect(Activity::query()
        ->where('subject_type', SystemSetting::class)
        ->where('subject_id', 'theme')
        ->count())->toBe(1);
});

test('activity cleanup does not expire history by default', function (): void {
    activity()->log('retained for reference');
    $activity = Activity::query()
        ->where('description', 'retained for reference')
        ->firstOrFail();

    expect(Artisan::call('activitylog:clean'))->toBe(1);

    $this->assertModelExists($activity);
});

test('deleting a subject keeps its audit history and deleted values', function (): void {
    $this->actingAs($this->admin);
    $user = User::factory()->create(['name' => 'Retained Subject']);
    $userId = $user->id;

    $user->delete();

    $activities = Activity::query()
        ->with('subject')
        ->where('subject_type', User::class)
        ->where('subject_id', $userId)
        ->orderBy('id')
        ->get();

    expect($activities)->toHaveCount(2)
        ->and($activities->last()->event)->toBe('deleted')
        ->and($activities->last()->subject)->toBeNull()
        ->and($activities->last()->attribute_changes->get('old')['name'])->toBe('Retained Subject');
});

test('deleting an actor does not remove activities they caused', function (): void {
    $actor = User::factory()->create();
    $this->actingAs($actor);

    SystemSetting::set('theme', 'dark');
    $activity = Activity::query()
        ->with('causer')
        ->where('subject_type', SystemSetting::class)
        ->where('subject_id', 'theme')
        ->firstOrFail();
    $actorId = $actor->id;

    $actor->delete();
    $activity->refresh();

    $this->assertModelExists($activity);
    expect($activity->causer_id)->toBe($actorId)
        ->and($activity->causer)->toBeNull();
});

test('event filtering preserves pagination metadata', function (): void {
    $this->withoutVite();
    $this->actingAs($this->admin);

    foreach (range(1, 23) as $index) {
        activity()
            ->causedBy($this->admin)
            ->event('updated')
            ->withChanges([
                'attributes' => ['name' => 'Updated '.$index],
                'old' => ['name' => 'Original '.$index],
            ])
            ->log('updated');
    }

    activity()->event('created')->log('created');

    $this->get('/admin/audit-trails?event=updated&page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->has('activities.data', 3)
            ->where('activities.total', 23)
            ->where('activities.current_page', 2)
            ->where('filters.event', 'updated')
        );
});
