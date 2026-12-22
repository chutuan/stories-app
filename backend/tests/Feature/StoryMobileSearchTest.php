<?php

namespace Tests\Feature;

use App\Models\Chapter;
use App\Models\Story;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoryMobileSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_audio_and_length_filters_apply_before_pagination(): void
    {
        foreach (range(1, 22) as $id) {
            $story = Story::create(['title' => "Story $id", 'slug' => "story-$id", 'status' => 'completed']);
            Chapter::create(['story_id' => $story->id, 'number' => 1, 'title' => 'One', 'content' => 'A',
                'audio_path' => $id === 1 ? null : 'chapter.mp3']);
            if ($id === 22) {
                Chapter::create(['story_id' => $story->id, 'number' => 2, 'title' => 'Two', 'content' => 'B']);
            }
        }
        $this->getJson('/api/stories?audio=1&page=2')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/stories?audio=1&min_chapters=2&status=completed')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $story->id);
        $this->getJson('/api/stories?min_chapters=50')->assertOk()->assertJsonCount(0, 'data');
    }
}
