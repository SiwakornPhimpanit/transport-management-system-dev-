<?php
use PHPUnit\Framework\TestCase;

final class VehicleTest extends TestCase
{
    public function testControllerLoads(): void
    {
        self::assertTrue(class_exists(App\Controllers\VehicleController::class));
    }
}
