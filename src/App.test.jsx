import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { DEMO_ACCOUNT } from './store/authSlice';
import { addSongToQueue } from './store/queueSlice';
import { renderWithProviders } from './test/renderWithProviders';

describe('App', () => {
    it('renders the home page with tracks and the chart', () => {
        renderWithProviders(<App />);

        expect(screen.getByRole('heading', { name: 'Audiora' })).toBeInTheDocument();
        expect(screen.getAllByText('Bánh Mì Không').length).toBeGreaterThan(0);
        expect(screen.getByRole('button', { name: 'Top 10 Billboard' })).toHaveClass('active');
    });

    it('redirects anonymous users from a private route to the login page', () => {
        renderWithProviders(<App />, { route: '/mymusic' });

        expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    });

    it('logs in with the demo account and returns to the requested page', async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />, { route: '/mymusic' });

        const form = within(screen.getByRole('heading', { name: 'Sign in' }).closest('form'));

        await user.type(form.getByPlaceholderText('Email...'), DEMO_ACCOUNT.email);
        await user.type(form.getByPlaceholderText('Password...'), DEMO_ACCOUNT.password);
        await user.click(form.getByRole('button', { name: 'Sign in' }));

        expect(await screen.findByText('Tạo playlist mới')).toBeInTheDocument();
        expect(screen.getByText(DEMO_ACCOUNT.email)).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem('user'))).toEqual({ email: DEMO_ACCOUNT.email });
    });

    it('switches the active chart tab', async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);

        await user.click(screen.getByRole('button', { name: 'K-Pop Chart' }));

        expect(screen.getByRole('button', { name: 'K-Pop Chart' })).toHaveClass('active');
        expect(screen.getByRole('button', { name: 'Top 10 Billboard' })).not.toHaveClass('active');
        expect(screen.getByText('No songs in this chart yet')).toBeInTheDocument();
    });

    it('opens and closes a song dropdown and adds the song to the queue', async () => {
        const user = userEvent.setup();
        const { store } = renderWithProviders(<App />);
        const [moreButton] = screen.getAllByRole('button', { name: 'More options' });

        await user.click(moreButton);
        expect(screen.getByText('Add to next up')).toBeInTheDocument();

        await user.click(moreButton);
        expect(screen.queryByText('Add to next up')).not.toBeInTheDocument();

        await user.click(moreButton);
        await user.click(screen.getByText('Add to next up'));
        expect(store.getState().queue.queue).toHaveLength(1);
        expect(screen.queryByText('Add to next up')).not.toBeInTheDocument();
    });

    it('starts the audio once the chosen song has a source', async () => {
        const user = userEvent.setup();
        const sources = [];
        const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function () {
            sources.push(this.getAttribute('src'));
            return Promise.resolve();
        });
        const { container } = renderWithProviders(<App />);

        await user.click(container.querySelector('.track-item .lazyload-icon'));

        await waitFor(() => expect(sources.at(-1)).toBe('/demo/audio/2tA704YZh.mp3'));
        play.mockRestore();
    });

    it('says that the sound is demo audio', () => {
        renderWithProviders(<App />);

        expect(screen.getByText('Demo audio')).toBeInTheDocument();
    });

    describe('Next and Previous', () => {
        const setup = () => {
            const user = userEvent.setup();
            const { container, store } = renderWithProviders(<App />);
            const { tracks } = store.getState().track;
            const expectSong = (song) =>
                waitFor(() => expect(store.getState().song.data.id).toBe(song.id));
            return {
                store,
                tracks,
                play: async (index) => {
                    const row = container.querySelectorAll('.track-item')[index];
                    await user.click(row.querySelector('.lazyload-icon'));
                    await expectSong(tracks[index]);
                },
                press: async (name, song) => {
                    await user.click(screen.getByRole('button', { name }));
                    await expectSong(song);
                },
            };
        };

        it('follow the track list, whatever was played before', async () => {
            const { tracks, play, press } = setup();

            await play(0);
            await press('Previous', tracks.at(-1));
            await press('Previous', tracks.at(-2));
            await press('Next', tracks.at(-1));
            await press('Next', tracks[0]);

            await play(4);
            await play(2);
            await press('Next', tracks[3]);
            await press('Next', tracks[4]);
            await press('Next', tracks[5]);
        });

        it('play the songs added to "Next up" first, once each', async () => {
            const { store, tracks, play, press } = setup();

            await play(0);
            await press('Next', tracks[1]);
            act(() => store.dispatch(addSongToQueue(tracks[8])));
            act(() => store.dispatch(addSongToQueue(tracks[0])));
            await press('Next', tracks[8]);
            await press('Next', tracks[0]);
            await press('Next', tracks[1]);
        });
    });

    it('ignores a pause event that arrives after playback has resumed', async () => {
        const user = userEvent.setup();
        const { container, store } = renderWithProviders(<App />);
        const audio = container.querySelector('audio');

        await user.click(container.querySelector('.track-item .lazyload-icon'));
        await waitFor(() => expect(store.getState().song.isPlaying).toBe(true));

        Object.defineProperty(audio, 'paused', { value: false, configurable: true });
        fireEvent.pause(audio);
        expect(store.getState().song.isPlaying).toBe(true);

        Object.defineProperty(audio, 'paused', { value: true });
        fireEvent.pause(audio);
        expect(store.getState().song.isPlaying).toBe(false);
    });

    it('opens the mobile menu from the burger button', async () => {
        const user = userEvent.setup();
        const { container } = renderWithProviders(<App />);

        await user.click(container.querySelector('.burger'));

        expect(container.querySelector('.nav-links')).toHaveClass('nav-fade');
        expect(container.querySelector('.burger')).toHaveClass('burger-toggle');
    });
});
