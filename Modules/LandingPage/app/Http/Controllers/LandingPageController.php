<?php

declare(strict_types=1);

namespace Modules\LandingPage\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Modules\LandingPage\Http\Requests\IndexLandingPageRequest;

final class LandingPageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexLandingPageRequest $request): Response
    {
        return Inertia::render('LandingPage/Index');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('LandingPage/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): void
    {
        //
    }

    /**
     * Show the specified resource.
     */
    public function show(string $id): Response
    {
        return Inertia::render('LandingPage/Show', [
            //
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id): Response
    {
        return Inertia::render('LandingPage/Edit', [
            //
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): void
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): void
    {
        //
    }
}
