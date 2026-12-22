import { asset } from '../config';

// The titles are real songs, but the covers and melodies in public/demo/ are generated.
const song = (id, title, artists) => ({
    id,
    title,
    artists,
    thumbnail: asset(`demo/covers/${id}.svg`),
    source: asset(`demo/audio/${id}.mp3`),
});

export const songs = [
    song('2tA704YZh', 'Bánh Mì Không', ['Đạt G', 'DuUyen']),
    song('D7POB9MSY', 'Em Một Mình Quen Rồi', ['Dương Hoàng Yến', 'Thanh Hưng']),
    song('qqoRRFpty', 'Sao Chẳng Phải Là Anh', ['Chi Dân']),
    song('_X-OqfFch', 'Hết Yêu Thật Sao (Let Me Love You)', ['JSOL']),
    song('sbb6mttR_', 'Xin Đừng Buông Tay (Solo Version)', ['Noo Phước Thịnh']),
    song('BoRBtQI-Y', 'Việt Nam Tôi', ['Jack', 'K-ICM']),
    song('LztycCTcA', 'Phải Làm Gì ?', ['Quang Đăng Trần', 'Đoàn Minh Vũ']),
    song('IoRsKAAA-', 'Tình Đẹp Đến Mấy Cũng Tàn', ['Việt']),
    song('qLYfskz6y', 'Mãi Mãi Là Một Lời Nói Dối (Piano Version)', ['Khổng Tú Quỳnh', 'RIN9']),
    song('BdmHp6eco', 'Mình Yêu Nhau Từ Lúc Nào (Pháp Sư Mù OST)', ['Trung Quân Idol']),
    song('V4dtqrT6VS', 'Yêu Làm Chi (Cover)', ['Thu Thủy', 'Ti Kull']),
    song('QJTpZCUg', 'Em Ổn Không', ['Trịnh Thiên Ân', 'ViruSs']),
    song('CY8uYlZt', 'Lá Xa Lìa Cành', ['Lê Bảo Bình']),
    song('yIIG-zx0g', 'Sai Lầm Của Anh', ['Đình Dũng']),
    song('fgi0-BjXl', 'Mãi Mãi Là Một Lời Nói Dối', ['Khổng Tú Quỳnh', 'RIN9']),
];

export const getSongs = (ids) => ids.map((id) => songs.find((item) => item.id === id));
