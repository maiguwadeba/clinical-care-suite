import { AUTO, Events, Game as PhaserGame, Scale, Scene } from 'phaser';

// ---------------------------------------------------------------------------
// GAME CONSTANTS — inline here; do NOT create a constants.ts file.
// ---------------------------------------------------------------------------
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const COLORS = {
    BACKGROUND: 0x028af8,
    TEXT: '#ffffff',
} as const;

// ---------------------------------------------------------------------------
// EVENT BUS — shared React <-> Phaser bridge (named export).
// Scenes `EventBus.emit(...)` to update the React HUD (src/App.tsx
// subscribes); React `EventBus.emit(...)` to command scenes. Keep event-name
// strings as constants in this file so both sides can't drift.
// ---------------------------------------------------------------------------
export const EventBus = new Events.EventEmitter();

// ---------------------------------------------------------------------------
// AVAILABLE ASSET MANIFEST (public/assets/) — every shipped asset, no search
// turns needed. The template loads NO assets by default; add a preload()
// to the Game scene below and load only what your game uses:
//
//   letters (a-z alphabet sprites):
//     assets/letters/a.png … z.png → this.load.image('letter_a', 'assets/letters/a.png')
//
//   fx (particle / effect sprites):
//     assets/fx/star.png  → this.load.image('fx_star',  'assets/fx/star.png')
//     assets/fx/spark.png → this.load.image('fx_spark', 'assets/fx/spark.png')
//     assets/fx/smoke.png → this.load.image('fx_smoke', 'assets/fx/smoke.png')
//     assets/fx/glow.png  → this.load.image('fx_glow',  'assets/fx/glow.png')
//
//   audio (sfx + two BGM loops):
//     assets/audio/sfx_button.mp3 … sfx_jump.mp3, sfx_powerup.mp3, sfx_win.mp3,
//     bgm_chill.mp3, bgm_action.mp3
//     → this.load.audio('sfx_jump', 'assets/audio/sfx_jump.mp3')
//
//   vehicles:
//     assets/vehicles/civil_vehicles.png → 'civil_vehicles' (sprite sheet)
// ---------------------------------------------------------------------------

const StartGame = (parent: string) =>
{
    //  Find out more information about the Game Config at:
    //  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
    const config: Phaser.Types.Core.GameConfig = {
        type: AUTO,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        parent,
        backgroundColor: '#028af8',
        scale: {
            mode: Scale.FIT,
            autoCenter: Scale.CENTER_BOTH,
        },
        physics: {
            default: 'arcade',
            arcade: { gravity: { x: 0, y: 0 } },
        },
        scene: [Game],
    };

    const game = new PhaserGame(config);
    if (typeof window !== 'undefined') {
        (window as any).__PHASER_GAME__ = game;
        (window as any).__PHASER_EVENT_BUS__ = EventBus;
    }
    return game;
};

// ---------------------------------------------------------------------------
// THE GAME SCENE — the whole game lives in this one class. Replace the
// placeholder create() with the real game. If the genre truly needs extra
// scenes (menu / game-over), add the classes in THIS file and register them
// in the `scene:` list above — never create new scene files.
// ---------------------------------------------------------------------------
export class Game extends Scene
{
    constructor ()
    {
        super('Game');
    }

    create ()
    {
        //  Neutral background + placeholder text — replace with the real game.
        this.cameras.main.setBackgroundColor(COLORS.BACKGROUND);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2,
            'Make something fun!\nand share it with us:\nsupport@phaser.io',
            { color: COLORS.TEXT, fontFamily: 'Arial', fontSize: '32px' })
            .setOrigin(0.5)
            .setDepth(100);

        //  Hand this scene to React (App.tsx listens for 'current-scene-ready'
        //  and stores the scene on its phaserRef).
        EventBus.emit('current-scene-ready', this);

        //  Shutdown cleanup (teaching pattern): everything this scene owns
        //  must be torn down here or it keeps running after the scene is
        //  stopped — timers/tweens fire into a dead scene and listeners
        //  leak across restarts. Phaser emits 'shutdown' before the scene
        //  is destroyed.
        this.events.once('shutdown', () =>
        {
            //  Timers (this.time.delayedCall / addEvent) owned by this scene.
            this.time.removeAllEvents();

            //  Tweens created by this scene (this.tweens.add).
            this.tweens.killAll();

            //  Keyboard/pointer listeners registered on this scene's input.
            this.input.keyboard?.removeAllListeners();

            //  Audio playing through this scene's sound manager.
            this.sound.stopAll();
        });
    }

    update (time: number, delta: number)
    {
        //  Per-frame logic. `delta` is in MILLISECONDS — divide by 1000 for seconds.
    }
}

export default StartGame;
