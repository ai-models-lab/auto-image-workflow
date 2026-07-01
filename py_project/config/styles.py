"""
Style prompt modifiers preset dictionary to automatically wrap base user prompts.
"""

STYLE_PRESETS = {
    "none": {
        "name": "原始风格 (None)",
        "prompt_suffix": ""
    },
    "cinematic": {
        "name": "电影级写实 (Cinematic)",
        "prompt_suffix": ", cinematic lighting, shallow depth of field, dramatic shadows, photorealistic, 8k resolution, shot on 35mm lens"
    },
    "anime": {
        "name": "日系二次元 (Anime/Manga)",
        "prompt_suffix": ", beautiful anime illustration, vibrant colors, detailed line art, studio ghibli inspired, aesthetic digital art"
    },
    "watercolor": {
        "name": "手绘水彩 (Watercolor)",
        "prompt_suffix": ", soft watercolor painting, bleeding colors, artistic hand-drawn, textured paper, pastel colors, elegant"
    },
    "pixel": {
        "name": "像素复古 (Pixel Art)",
        "prompt_suffix": ", classic 16-bit pixel art, retro video game style, vibrant color palette, crisp pixels, nostalgic"
    },
    "cyberpunk": {
        "name": "赛博朋克 (Cyberpunk)",
        "prompt_suffix": ", cyberpunk aesthetic, neon glowing lights, futuristic city streets, wet asphalt reflection, dark ambient, synthwave style"
    },
    "3d-render": {
        "name": "3D卡通渲染 (3D Pixar Style)",
        "prompt_suffix": ", cute 3D render, clay style, toy style, pixar character design, vibrant lighting, smooth textures, raytracing"
    }
}
