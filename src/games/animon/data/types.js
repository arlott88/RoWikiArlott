export default {
    Air: {
        none: [],
        strong: ["Fighting", "Leaf"],
        weak: ["Electric", "Weapon"],
    },
    Dark: {
        none: [],
        strong: ["Psychic", "Summon"],
        weak: ["Fighting", "Light", "Dark"],
    },
    Demon: {
        none: [],
        strong: ["Light", "Psychic", "Normal"],
        weak: ["Dark", "Shadow", "Demon"],
    },
    Dragon: {
        none: [],
        strong: ["Dragon", "Power", "Summon"],
        weak: ["Weapon", "Light"],
    },
    Electric: {
        none: ["Ground"],
        strong: ["Water", "Air"],
        weak: ["Electric", "Leaf", "Dragon"],
    },
    Fighting: {
        none: ["Shadow"],
        strong: ["Normal", "Ice", "Dark", "Weapon"],
        weak: ["Air", "Psychic", "Light", "Summon", "Power"],
    },
    Fire: {
        none: [],
        strong: ["Ice", "Leaf", "Weapon"],
        weak: ["Water", "Fire", "Dragon"],
    },
    Ground: {
        none: ["Air"],
        strong: ["Fire", "Electric", "Weapon"],
        weak: ["Leaf"],
    },
    Ice: {
        none: [],
        strong: ["Air", "Leaf", "Dragon", "Ground"],
        weak: ["Fire", "Water", "Ice", "Weapon"],
    },
    Leaf: {
        none: [],
        strong: ["Water", "Ground"],
        weak: ["Fire", "Air", "Leaf", "Weapon", "Dragon"],
    },
    Light: {
        none: [],
        strong: ["Shadow", "Dark", "Dragon", "Demon"],
        weak: ["Light", "Weapon", "Power"],
    },
    Normal: {
        none: ["Shadow"],
        strong: [],
        weak: ["Weapon"],
    },
    Power: {
        none: [],
        strong: ["Fighting", "Ice"],
        weak: ["Psychic", "Shadow", "Dragon", "Power", "Weapon"],
    },
    Psychic: {
        none: [],
        strong: ["Fighting", "Power"],
        weak: ["Dark", "Shadow", "Psychic"],
    },
    Shadow: {
        none: ["Normal"],
        strong: ["Psychic", "Light"],
        weak: ["Dark", "Summon"],
    },
    Summon: {
        none: [],
        strong: ["Fighting", "Shadow", "Dark", "Demon"],
        weak: ["Light", "Psychic"],
    },
    Water: {
        none: [],
        strong: ["Fire", "Ground"],
        weak: ["Water", "Leaf", "Dragon"],
    },
    Weapon: {
        none: [],
        strong: ["Leaf", "Air", "Dragon", "Ice", "Power"],
        weak: ["Fire", "Fighting", "Ground"],
    },
};