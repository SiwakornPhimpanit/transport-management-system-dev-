<?php
use PHPUnit\Framework\TestCase;

final class BookingTest extends TestCase
{
    public function testControllerLoads(): void
    {
        self::assertTrue(class_exists(App\Controllers\BookingController::class));
    }
}
