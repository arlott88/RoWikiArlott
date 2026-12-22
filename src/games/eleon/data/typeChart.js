// Tabla de tipos del juego (ReplicatedStorage/Shared/GameData/EleonTypeChart).
// Fila = tipo atacante; solo se listan los multiplicadores distintos de 1.
export default {
    Basic: { Metal: 0.5, Soul: 0 },
    Bug: { Dark: 2, Metal: 0.5, Flora: 2, Psychic: 2, Fire: 0.5, Toxic: 0.5, Air: 0.5 },
    Dark: { Bug: 0.5, Dark: 0.5, Martial: 0.5, Psychic: 2, Fairy: 2, Soul: 2 },
    Electric: { Electric: 0.5, Earth: 0, Water: 2, Metal: 2, Mystic: 0.5, Flora: 0.5, Air: 2 },
    Earth: { Bug: 0.5, Electric: 2, Metal: 2, Flora: 0.5, Fire: 2, Toxic: 2, Air: 0 },
    Water: { Earth: 2, Water: 0.5, Mystic: 0.5, Flora: 0.5, Fire: 2 },
    Frost: { Bug: 2, Earth: 2, Water: 0.5, Frost: 0.5, Metal: 0.5, Flora: 2, Fire: 0.5, Air: 2 },
    Martial: { Basic: 2, Bug: 0.5, Dark: 2, Frost: 2, Metal: 2, Psychic: 0.5, Fairy: 0.5, Soul: 0, Air: 0.5 },
    Metal: { Electric: 0.5, Water: 0.5, Frost: 2, Metal: 0.5, Mystic: 2, Fire: 0.5, Fairy: 2 },
    Mystic: { Water: 2, Martial: 0.5, Metal: 0.5, Mystic: 2, Flora: 0.5, Fire: 2, Fairy: 2 },
    Flora: { Bug: 0.5, Earth: 2, Water: 2, Mystic: 2, Flora: 0.5, Fire: 0.5, Toxic: 0.5, Air: 0.5 },
    Psychic: { Dark: 0, Martial: 2, Metal: 0.5, Psychic: 0.5, Toxic: 2 },
    Fire: { Bug: 2, Water: 0.5, Frost: 2, Metal: 2, Mystic: 0.5, Flora: 2, Fire: 0.5, Fairy: 0.5 },
    Fairy: { Dark: 2, Flora: 0, Psychic: 0.5, Fairy: 0.5, Soul: 2, Air: 2 },
    Soul: { Basic: 0, Dark: 0.5, Mystic: 0.5, Psychic: 2, Fairy: 0, Soul: 2 },
    Toxic: { Bug: 0.5, Earth: 0.5, Martial: 2, Metal: 0, Mystic: 2, Flora: 2, Soul: 0.5, Toxic: 0.5 },
    Air: { Bug: 2, Electric: 0.5, Earth: 0.5, Frost: 0.5, Martial: 2, Metal: 0.5, Flora: 2, Fire: 2 },
};