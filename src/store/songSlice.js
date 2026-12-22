import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { API_URL } from '../config';
import { songs } from '../data/songs';
import api from '../utils/api';

const loadSong = async (id) => {
    if (API_URL) {
        const { data } = await api.get(`song/${id}`);
        return data;
    }

    const song = songs.find((item) => item.id === id);
    if (!song) throw new Error(`Unknown song: ${id}`);
    return song;
};

/** Plays a song and adds it to the queue. */
export const fetchSong = createAsyncThunk('song/fetch', loadSong);

/** Plays a song without changing the queue, for Next and Previous. */
export const stepToSong = createAsyncThunk('song/step', loadSong);

/** Fetches a song unless it is already the one loaded in the player. */
export const fetchSongIfNeeded = (id) => (dispatch, getState) => {
    if (getState().song.data.id !== id) {
        return dispatch(fetchSong(id));
    }
};

const initialState = {
    data: {},
    isFetching: false,
    isPlaying: false,
};

const songSlice = createSlice({
    name: 'song',
    initialState,
    reducers: {
        played(state) {
            state.isPlaying = true;
        },
        paused(state) {
            state.isPlaying = false;
        },
        togglePlay(state) {
            state.isPlaying = !state.isPlaying;
        },
    },
    extraReducers: (builder) => {
        builder
            .addMatcher(isAnyOf(fetchSong.pending, stepToSong.pending), (state) => {
                state.isFetching = true;
            })
            .addMatcher(isAnyOf(fetchSong.fulfilled, stepToSong.fulfilled), (state, action) => {
                state.data = action.payload;
                state.isFetching = false;
                state.isPlaying = true;
            })
            .addMatcher(isAnyOf(fetchSong.rejected, stepToSong.rejected), (state) => {
                state.isFetching = false;
            });
    },
});

export const { played, paused, togglePlay } = songSlice.actions;

export default songSlice.reducer;
