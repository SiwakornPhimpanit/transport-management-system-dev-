<?php
use PHPUnit\Framework\TestCase;

final class ScheduleTest extends TestCase
{
    public function testControllerLoads(): void
    {
        self::assertTrue(class_exists(App\Controllers\ScheduleController::class));
    }
}
