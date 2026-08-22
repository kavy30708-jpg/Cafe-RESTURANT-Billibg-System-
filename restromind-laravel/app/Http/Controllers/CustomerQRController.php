<?php

namespace App\Http\Controllers;

use App\Models\Restaurant;
use App\Models\Branch;
use App\Models\Table;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

class CustomerQRController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $restaurant = $user && $user->restaurant ? $user->restaurant : Restaurant::first();

        $branches = Branch::where('restaurant_id', $restaurant->id)->get();
        $tables = Table::where('restaurant_id', $restaurant->id)->get();

        $selectedBranchId = $request->input('branch_id', $branches->first()->id ?? null);
        $selectedTableId = $request->input('table_id', $tables->first()->id ?? null);

        // Generate Signed/Tokenized Customer Entry URL
        $baseUrl = url('/customer/login');
        $queryParams = [
            'restaurant' => $restaurant->id,
            'branch' => $selectedBranchId,
            'table' => $selectedTableId,
            'signature' => hash_hmac('sha256', "rest={$restaurant->id}&br={$selectedBranchId}&tbl={$selectedTableId}", config('app.key', 'restromind-secret')),
        ];

        $customerQrUrl = $baseUrl . '?' . http_build_query($queryParams);
        $qrImageUrl = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=8b5cf6&bgcolor=09090b&data=" . urlencode($customerQrUrl);

        return view('dashboard.customer_qr', compact(
            'restaurant',
            'branches',
            'tables',
            'selectedBranchId',
            'selectedTableId',
            'customerQrUrl',
            'qrImageUrl'
        ));
    }

    public function customerLoginForm(Request $request)
    {
        $restaurantId = $request->query('restaurant');
        $branchId = $request->query('branch');
        $tableId = $request->query('table');

        if ($restaurantId) {
            session([
                'qr_restaurant_id' => $restaurantId,
                'qr_branch_id' => $branchId,
                'qr_table_id' => $tableId,
            ]);
        }

        $restaurant = $restaurantId ? Restaurant::find($restaurantId) : Restaurant::first();
        $table = $tableId ? Table::find($tableId) : null;
        $branch = $branchId ? Branch::find($branchId) : null;

        if (Auth::check()) {
            if (Auth::user()->role === 'CUSTOMER') {
                return redirect()->route('customer.dashboard');
            }
            return redirect()->route('dashboard');
        }

        return view('auth.customer_login', compact('restaurant', 'branch', 'table'));
    }

    public function customerLoginSubmit(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|string',
            'password' => 'required|string',
        ]);

        $email = strtolower(trim($credentials['email']));
        $password = $credentials['password'];
        $remember = $request->has('remember');

        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if ($user && Hash::check($password, $user->password)) {
            Auth::guard('web')->login($user, $remember);
            $request->session()->regenerate();

            if ($user->role === 'CUSTOMER') {
                return redirect()->route('customer.dashboard')->with('success', 'Scan • Order • Enjoy! Welcome to ' . ($user->restaurant->name ?? 'RestroMind Cafe'));
            }
            return redirect()->route('dashboard');
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }
}
