<?php
use PHPUnit\Framework\TestCase;

final class AuthTest extends TestCase
{
    public function testControllerLoads(): void
    {
        self::assertTrue(class_exists(App\Controllers\AuthController::class));
    }
}
