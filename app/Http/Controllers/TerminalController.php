<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class TerminalController extends Controller
{
    /**
     * Display the terminal landing page.
     */
    public function index(): Response
    {
        return Inertia::render('Terminal/Index');
    }
}
