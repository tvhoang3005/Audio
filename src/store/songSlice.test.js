import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { songs } from '../data/songs';

const loadStore = async () => {
    vi.resetModules();
    const { setupStore } = await import('.');
    const { fetchSong } = await import('./songSlice');
    const { default: api } = await import('../utils/api');
    return { store: setupStore(), fetchSong, api };
};

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('songs without an API', () => {
    it.each(songs)('plays $title from files that ship with the app', async (song) => {
        const { store, fetchSong } = await loadStore();
        await store.dispatch(fetchSong(song.id));

        expect(store.getState().song).toMatchObject({ data: song, isPlaying: true });
        expect(existsSync(join('public', song.source))).toBe(true);
        expect(existsSync(join('public', song.thumbnail))).toBe(true);
    });

    it('lists only songs that can be played', async () => {
        const { store } = await loadStore();
        const { track, chart } = store.getState();
        const listed = [...track.tracks, ...Object.values(chart.charts).flat()];

        listed.forEach((song) => expect(songs).toContainEqual(song));
    });

    it('stops loading when the song is unknown', async () => {
        const { store, fetchSong } = await loadStore();
        await store.dispatch(fetchSong('missing'));

        expect(store.getState().song).toMatchObject({ isFetching: false, isPlaying: false });
    });
});

it('loads songs from the API when one is set', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com');
    const { store, fetchSong, api } = await loadStore();
    const data = { id: 'a', title: 'From the API', artists: [], source: 'song.mp3' };
    const get = vi.spyOn(api, 'get').mockResolvedValue({ data });

    await store.dispatch(fetchSong('a'));

    expect(api.defaults.baseURL).toBe('https://api.example.com');
    expect(get).toHaveBeenCalledWith('song/a');
    expect(store.getState().song.data).toEqual(data);
});
