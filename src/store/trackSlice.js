import { createSlice } from '@reduxjs/toolkit';
import { getSongs } from '../data/songs';

const initialState = {
    tracks: getSongs([
        '2tA704YZh',
        'D7POB9MSY',
        'qqoRRFpty',
        '_X-OqfFch',
        'sbb6mttR_',
        'BoRBtQI-Y',
        'LztycCTcA',
        'IoRsKAAA-',
        'qLYfskz6y',
        'BdmHp6eco',
        'V4dtqrT6VS',
        'QJTpZCUg',
    ]),
};

const trackSlice = createSlice({
    name: 'track',
    initialState,
    reducers: {},
});

export const selectTracks = (state) => state.track.tracks;

export default trackSlice.reducer;
