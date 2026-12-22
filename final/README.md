# Showroom3D

### Spin it before you buy it: look at a real product in 3D, right in your web browser.

**Try it now:** [anhkhoi020103.github.io/cs460student/final/](https://anhkhoi020103.github.io/cs460student/final/)

![The Reebok shoe in Showroom3D, with the product card on the left and the toolbar on the right](images/01-main.png)

| | |
|---|---|
| Course | CS460 Computer Graphics, University of Massachusetts Boston, Fall 2026 |
| Instructor | Professor Daniel Haehn |
| Submitted by | Hoang Anh Khoi |
| Code | [github.com/Anhkhoi020103/cs460student/tree/main/final](https://github.com/Anhkhoi020103/cs460student/tree/main/final) |

## Contents

1. [Description](#description)
2. [Usage](#usage)
3. [Features](#features)
4. [Keyboard shortcuts](#keyboard-shortcuts)
5. [Common problems and solutions](#common-problems-and-solutions)
6. [Known limitations](#known-limitations)
7. [Future improvements](#future-improvements)
8. [Installation](#installation)
9. [Credits and acknowledgment](#credits-and-acknowledgment)

# Description

When you shop online, you usually see only a few flat photos. It is hard to know how big a product really is, what it looks like from the back, or how it would look in another color.

Showroom3D fixes this. You can turn the product around, change its color and material, check its real size, change the lighting, and even place it in your own room with your phone. Nothing to install: it runs in Chrome, Edge, Firefox and Safari, on a computer or a phone, in English or Vietnamese.

All four products are 3D scans of real items, and each one keeps its real size:

| Product | Real size (width × height × depth) | Price shown |
|---|---|---|
| Reebok Classic Leather shoe | 10.9 × 11.6 × 28.9 cm | $85.00 |
| JanSport backpack | 35.9 × 44.0 × 36.8 cm | $40.00 |
| Black+Decker toaster | 28.8 × 18.9 × 31.8 cm | $45.00 |
| Cole Hardware mug | 16.6 × 9.5 × 12.6 cm | $10.00 |

# Usage

1. Open the live demo: [anhkhoi020103.github.io/cs460student/final/](https://anhkhoi020103.github.io/cs460student/final/)
2. A short guide appears the first time. Click <b>Start</b> to close it. The <b>?</b> button in the top right opens it again.
3. Click a product in the bar at the bottom of the screen.
4. Drag with the left mouse button to turn the product, use the mouse wheel to zoom, and drag with the right mouse button to move it. On a phone, swipe to turn and pinch to zoom.
5. Click <b>Reset view</b> (or press <b>R</b>) if you get lost.

The screen in the picture above has five parts:

- <b>Top bar:</b> <b>Find 3D models</b>, <b>Open file</b>, the language button (<b>VI / EN</b>) and <b>?</b>.
- <b>Top left:</b> the product card with the name, a short introduction, three highlights, the price and a <b>Buy now</b> button. <b>Buy now</b> opens the store page in a new tab.
- <b>Middle:</b> the 3D product.
- <b>Right side:</b> the toolbar with every tool described below.
- <b>Bottom:</b> the product bar.

# Features

## Colors and materials

Try the product in another color before you buy it. There are 17 ready-made colors, a custom color picker, and 7 materials: Original, Matte, Glossy, Metal, Chrome, Leather and Fabric. The option <b>Keep original pattern</b> mixes the new color with the scanned surface, so stitching and logos stay visible.

1. Click <b>Colors</b> in the toolbar (or click on the product).
2. Click a color circle, or keep the original color.
3. Click a material, for example <b>Chrome</b> for a shiny silver look like the picture below.
4. Click <b>Reset</b> to go back to the original look.

![The Reebok shoe with the Chrome material](images/02-colors.png)

## Real size

See how big the product really is. The <b>Size</b> panel shows the width, height and depth in centimeters, can draw a ruler on the product, and can put a familiar object next to it: a soda can, a phone, a desk (120 × 60 × 75 cm) or a 170 cm person.

1. Click <b>Size</b>.
2. Turn on <b>Show ruler on product</b>.
3. Under <b>Compare with</b>, click an object such as <b>Soda can</b> or <b>Desk</b> to see it next to the product. Click <b>None</b> to remove it.

In the picture below, the ruler shows the real size of the shoe: 10.9 cm wide (W), 11.6 cm high (H) and 28.9 cm long (D).

![The Reebok shoe with the ruler: W 10.9 cm, H 11.6 cm, D 28.9 cm](images/03-size.png)

## Measure

Measure the distance between any two points on the product. In the picture below, the measurement from the heel to the toe of the shoe is 29.0 cm, which matches its real length.

1. Click <b>Measure</b> (or press <b>M</b>).
2. Click one point on the product, then a second point. The distance appears in centimeters.
3. Click <b>Clear</b> to remove the measurements. Click <b>Measure</b> again or press <b>Esc</b> to stop.

![Measuring the shoe from the heel to the toe: 29.0 cm](images/04-measure.png)

## Lighting and reflections

See the product under different light. There are 4 light styles (Studio, Sunset, Dramatic, Showroom), 5 reflection settings (Studio, Sunset, City square, Outdoor, Off) and 3 backgrounds (Plain, Photo, Blurred photo). Shiny materials, like the steel toaster, reflect the place you pick, and the plain background changes color with it: warm orange for Sunset, dark for Dramatic.

1. Click <b>Lighting</b>.
2. Pick a <b>Light style</b>, and move <b>Brightness</b> if the product is too dark or too bright.
3. Under <b>Reflections</b>, pick <b>Sunset</b>. The steel toaster now reflects warm evening light, and the plain background turns orange, like in the picture below.
4. Under <b>Background</b>, pick Plain, Photo or Blurred photo.
5. Click <b>Reset</b> at the bottom to go back to the default look.

![The Black+Decker toaster with Sunset lighting and an orange background](images/05-lighting.png)

## View in your room (AR)

On a phone, place the product in your real room at its real size, with the colors you picked.

1. Open the live demo on your phone (Chrome on Android, Safari on iPhone).
2. Choose a product and a color.
3. Tap <b>View in room</b>, then <b>Place in my room</b>.
4. Point the phone at the floor and move it slowly.

## Share, photo and download

- <b>Share:</b> copies a link that opens the same product with the same colors, lighting and camera view.
- <b>Photo:</b> saves a PNG picture of the screen. Turn on <b>Transparent photo background</b> in <b>Lighting</b> for a picture with no background.
- <b>Download 3D:</b> saves the product with your changes as a .glb file that other 3D apps can open.

## Your own 3D files and Sketchfab

- <b>Open file:</b> choose a .glb, .gltf, .obj or .zip file, or drag it onto the page. If the model lies on its side, click <b>Stand it up</b> in <b>Size</b>. If its size is wrong, type the real length in <b>Real size</b> and click <b>Apply</b>. Your own files have no price or <b>Buy now</b> button.
- <b>Find 3D models:</b> search free models on Sketchfab inside the app. Downloading needs a free Sketchfab API token (on sketchfab.com: Settings, then Password & API). The product card shows the author and license of each model.

## Teaser mode

Add `?teaser=1` to the end of the link to get a clean, auto-playing view with no buttons. It is used to record the short project video.

# Keyboard shortcuts

| Key | What it does |
|---|---|
| Space | Turn auto-rotate on or off |
| R | Reset the camera view |
| D | Show or hide the ruler |
| M | Start or stop measuring |
| S | Save a photo |
| U | Stand up a model that is lying on its side |
| Esc | Stop measuring and close the panels |

# Common problems and solutions

1. <b>Q:</b> The page is empty or shows an error. How do I fix that?

   <b>A:</b> You probably opened `index.html` by double-clicking it. Use the live demo link, or start a local web server as shown in [Installation](#installation).

2. <b>Q:</b> I can't see the product anymore.

   <b>A:</b> Click <b>Reset view</b> or press <b>R</b>.

3. <b>Q:</b> The product is too dark or too bright.

   <b>A:</b> Open <b>Lighting</b> and move <b>Brightness</b>, or click <b>Reset</b>.

4. <b>Q:</b> My own model is lying on its side, or has a strange size (for example, a 190 cm shoe).

   <b>A:</b> Open <b>Size</b> and click <b>Stand it up</b> (or press <b>U</b>). For the size, type the real length of the longest side in <b>Real size</b> and click <b>Apply</b>. Many 3D files do not store real units, so the app has to guess.

5. <b>Q:</b> AR does not work.

   <b>A:</b> AR needs a phone that supports it (ARCore on Android, ARKit on iPhone) and the https live demo link. It does not work on a computer.

6. <b>Q:</b> The Sketchfab download fails.

   <b>A:</b> Check that your API token is saved in the search window, and that the model allows downloads.

# Known limitations

- Each scanned product is one single piece, so the color changes the whole product (not only the sole or the laces).
- Some materials look strange on scans. For example, Chrome on the backpack keeps the fabric pattern.
- The JanSport backpack is 36.8 cm deep. This is the real scan: the bag was full and its straps stick out.
- AR only works on phones, and only over a secure (https) link.
- Share links only work for the products in the bar, not for your own files.
- Prices and <b>Buy now</b> links are examples (Amazon search pages). There is no real cart or payment.
- The app needs the internet, because three.js and the AR viewer are loaded online.

# Future improvements

For the products, I would like to split each scan into parts so you can recolor only the sole or the laces, and add info pins that point to a part and explain it. I would also add more products, make the model files smaller so the app loads faster, and stand up sideways models automatically.

For shopping, the next steps are comparing two products side by side, a real cart and checkout, letting sellers add a name, price and store link to a model they upload, and share links for your own files.

For AR and Sketchfab, a QR code on the computer screen would open AR on your phone in one step, measuring inside AR would be useful, and a one-click Sketchfab sign-in would replace pasting a token.

# Installation

You only need Python 3 and a web browser. There are no packages to install: the app is plain HTML and JavaScript, and three.js is loaded from the internet.

1. Download the code:

    ```
    git clone https://github.com/Anhkhoi020103/cs460student.git
    cd cs460student/final
    ```

2. Start a local web server in this folder:

    ```
    python -m http.server 8000
    ```

3. Open [http://localhost:8000](http://localhost:8000) in your browser.

To add a new product, add one entry to `assets/products.json` (name, introduction, highlights, price, store link and model file) and put the model in `assets/models/`. No code changes are needed.

Folder structure:

```
final/
  index.html     the page
  style.css      the design
  js/main.js     starts the app and connects everything
  js/core/       renderer, camera, lights, floor
  js/env/        reflections and background colors
  js/model/      loading models and changing materials
  js/tools/      measuring, photo, share link, AR, Sketchfab
  js/ui/         buttons, panels and languages
  assets/        product list, 3D models, HDR images
  images/        pictures used in this README
```

# Credits and acknowledgment

This project was made by Hoang Anh Khoi for CS460 - Computer Graphics at the University of Massachusetts Boston ([CS460.org](https://cs460.org/)).

It uses many ideas from the course: the scene graph and transforms (each model is centered, placed on the floor, turned upright and scaled to its real size), camera control, lights and soft shadows, PBR materials, environment maps for reflections, raycasting for picking and measuring, and loading and exporting glTF and OBJ files. Special thanks to Professor Daniel Haehn and the CS460 staff for the lessons and the guidance.

Thanks also to the people who made the free models and tools this project uses:

- The Reebok shoe, JanSport backpack, Black+Decker toaster and Cole Hardware mug come from [Google Scanned Objects](https://arxiv.org/abs/2204.11918) (Downs et al., 2022), license [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/), taken from [kevinzakka/mujoco_scanned_objects](https://github.com/kevinzakka/mujoco_scanned_objects). Brand names belong to their owners.
- The HDR images venice_sunset, royal_esplanade and quarry_01 come from [Poly Haven](https://polyhaven.com/) (CC0), through the three.js examples.
- [three.js](https://threejs.org/) r170 (MIT), [Google model-viewer](https://modelviewer.dev/) 4.0 for AR (Apache-2.0), [fflate](https://github.com/101arrowz/fflate) 0.8 for .zip files (MIT), the Google Draco decoder 1.5.7 (Apache-2.0), and the [Sketchfab Data API](https://sketchfab.com/developers/data-api/v3). Models from Sketchfab belong to their authors, and the app shows the author and license of each one.

The professor allowed AI tools for this project. Parts of the code and this README were written with help from Claude (Anthropic), and I checked and tested everything.
