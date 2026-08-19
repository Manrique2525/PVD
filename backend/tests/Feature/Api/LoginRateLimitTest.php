<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginRateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_works_normally(): void
    {
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => 'password',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'test@example.com',
            'password' => 'password',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    public function test_invalid_login_returns_422(): void
    {
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'test@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_rate_limiting_triggers_after_excessive_attempts(): void
    {
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        // Make 5 failed attempts (the limit)
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => 'test@example.com',
                'password' => 'wrong-password',
            ]);
        }

        // The 6th attempt should be rate limited
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'test@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(429);
    }

    public function test_rate_limiting_is_per_ip_and_email(): void
    {
        // Create two different users
        $user1 = User::factory()->create([
            'email' => 'user1@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        $user2 = User::factory()->create([
            'email' => 'user2@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        // Exhaust rate limit for user1
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => 'user1@example.com',
                'password' => 'wrong-password',
            ]);
        }

        // user2 should still be able to login
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'user2@example.com',
            'password' => 'password',
        ]);

        $response->assertStatus(200);
    }

    public function test_rate_limiting_header_present_when_exceeded(): void
    {
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => 'password',
            'is_active' => true,
        ]);

        // Exhaust rate limit
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => 'test@example.com',
                'password' => 'wrong-password',
            ]);
        }

        // Verify rate limited response has Retry-After header
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'test@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(429)
            ->assertHeader('Retry-After');
    }
}
