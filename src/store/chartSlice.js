import { createSlice } from '@reduxjs/toolkit';
import { getSongs } from '../data/songs';

// Charts are static demo data; only the active tab changes at runtime.
const initialState = {
    charts: {
        pop: getSongs([
            'CY8uYlZt',
            '2tA704YZh',
            'D7POB9MSY',
            'yIIG-zx0g',
            'fgi0-BjXl',
            'qqoRRFpty',
        ]),
        kpop: [],
        vpop: getSongs([
            'BoRBtQI-Y',
            'sbb6mttR_',
            'V4dtqrT6VS',
            'BdmHp6eco',
            '_X-OqfFch',
            'QJTpZCUg',
        ]),
    },
    activeChart: 'pop',
};

const chartSlice = createSlice({
    name: 'chart',
    initialState,
    reducers: {
        setActiveChart(state, action) {
            state.activeChart = action.payload;
        },
    },
});

export const { setActiveChart } = chartSlice.actions;

export const selectActiveChart = (state) => state.chart.activeChart;
export const selectActiveChartSongs = (state) => state.chart.charts[state.chart.activeChart];

export default chartSlice.reducer;
