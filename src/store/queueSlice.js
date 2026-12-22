import { createSlice } from '@reduxjs/toolkit';
import { fetchSong } from './songSlice';

const initialState = {
    queue: [],
    isOpen: false,
};

const addIfMissing = (state, song) => {
    if (!state.queue.some((item) => item.id === song.id)) {
        state.queue.push(song);
    }
};

const queueSlice = createSlice({
    name: 'queue',
    initialState,
    reducers: {
        toggleQueue(state) {
            state.isOpen = !state.isOpen;
        },
        addSongToQueue(state, action) {
            // Next plays these songs first. Songs that joined by being played are only listed.
            const existing = state.queue.find((song) => song.id === action.payload.id);
            if (existing?.isUpNext) return;
            state.queue = state.queue.filter((song) => song.id !== action.payload.id);
            state.queue.push({ ...action.payload, isUpNext: true });
        },
        clearQueue(state) {
            state.queue = [];
        },
        removeFromQueue(state, action) {
            state.queue = state.queue.filter((song) => song.id !== action.payload);
        },
    },
    extraReducers: (builder) => {
        // Every song that gets loaded into the player also joins the queue.
        builder.addCase(fetchSong.fulfilled, (state, action) => {
            const { title, artists, thumbnail } = action.payload;
            addIfMissing(state, { id: action.meta.arg, title, artists, thumbnail });
            delete state.queue.find((song) => song.id === action.meta.arg).isUpNext;
        });
    },
});

export const { toggleQueue, addSongToQueue, clearQueue, removeFromQueue } = queueSlice.actions;

export default queueSlice.reducer;
