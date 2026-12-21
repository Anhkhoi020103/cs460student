# Showroom3D: Spin It Before You Buy It

| | |
|---|---|
| Project | Showroom3D: Spin It Before You Buy It (final project) |
| Course | CS460 Computer Graphics, University of Massachusetts Boston, Fall 2026 |
| Instructor | Professor Daniel Haehn |
| Submitted by | Hoang Anh Khoi |
| Live demo | https://anhkhoi020103.github.io/cs460student/final/ |
| Code | https://github.com/Anhkhoi020103/cs460student/tree/main/final |

Hello, and welcome to Showroom3D! This is my final project for CS460 Computer Graphics. It is a 3D product viewer that runs in your web browser: you can turn a real product around, change its color, check its size, and place it in your room with your phone, all before you buy it. You do not need to install anything. Just open the live demo link above.

This README starts with the most important parts (what the app is, how to open it, and how to use it). Technical details and full credits are at the end.

## Contents

1. What is Showroom3D?
2. How to open the app
3. Features
4. How to use the app, step by step
5. Keyboard shortcuts
6. Common problems
7. Known limitations
8. Future improvements
9. Installation for developers
10. How it works
11. Credits

## 1. What is Showroom3D?

When you shop online, you usually see only a few flat photos. It is hard to know how big a product really is, what it looks like from the back, or how it would look in another color.

Showroom3D lets you look at a product in 3D before you buy it. You can turn it around, change its color, check its size, and even place it in your room with your phone.

All products in the app are 3D scans of real items. A 3D scan is a copy of a real object, made from many photos. Each product keeps its real size:

| Product | Real size (width × height × depth) | Price shown |
|---|---|---|
| Reebok Classic Leather shoe | 10.9 × 11.6 × 28.9 cm | $85.00 |
| JanSport backpack | 35.9 × 44.0 × 36.8 cm | $40.00 |
| Black+Decker toaster | 28.8 × 18.9 × 31.8 cm | $45.00 |
| Cole Hardware mug | 16.6 × 9.5 × 12.6 cm | $10.00 |

The app works in English and Vietnamese.

## 2. How to open the app

The easiest way is the live demo. Click this link, or copy it into Chrome, Edge, Firefox or Safari:

https://anhkhoi020103.github.io/cs460student/final/

Wait a few seconds. The first time, a short guide appears. Click "Start" to close it. You can open it again later with the "?" button in the top right corner.

To use AR, open the same link on your phone.

## 3. Features

**Look at the product**
- Turn the product around, zoom in and out, and move it on the screen.
- Let the product turn by itself (auto-rotate).
- Go back to the first camera view with one button.

**Product information**
- A card in the top left corner shows the product name, a short introduction, three highlights, the price and a "Buy now" button.
- "Buy now" opens the store page in a new tab.

**Colors and materials**
- 17 ready-made colors and a custom color picker.
- 7 materials: Original, Matte, Glossy, Metal, Chrome, Leather and Fabric.
- "Keep original pattern": the new color is mixed with the scanned surface, so details like stitching and logos stay visible. Turn it off to get a flat, solid color.
- "Reset" brings back the original look.

**Size**
- The real size in centimeters (width × height × depth).
- A ruler drawn on the product.
- Compare the product with a soda can, a phone, a desk (120 × 60 × 75 cm) or a 170 cm person standing next to it.
- Measure the distance between any two points on the product.
- "Stand it up": fixes a model that is lying on its side.
- "Real size": for your own files, type the real length and the model is resized to match.

**Lighting and background**
- 4 light styles: Studio, Sunset, Dramatic and Showroom.
- Brightness and main light sliders, and a floor shadow you can turn on or off.
- 5 reflection settings (environment): Studio, Sunset, City square, Outdoor and Off. Shiny materials, like the steel toaster, reflect these places.
- 3 background types: Plain, Photo and Blurred photo.
- The Plain background changes color with the light and the reflections. For example, it is warm orange for Sunset, dark for Dramatic and light blue for City square.

**Share and save**
- Share: copies a link that opens the same product with the same colors, lighting and camera view.
- Photo: saves a picture of the screen as a PNG file, with an option for a transparent background.
- Download 3D: saves the product with your changes as a .glb 3D file.

**View in your room (AR)**
- On a phone, the product appears in your real room at its real size, with the colors you picked.

**Your own models**
- Open your own 3D file (.glb, .gltf, .obj or .zip), or drag it onto the page.
- Search free 3D models on Sketchfab inside the app.

**Easy to use**
- English and Vietnamese, with a language button.
- A short guide the first time you open the app.
- Big buttons, and a layout that also works on phones.

**Teaser mode**
- Open the app with `?teaser=1` at the end of the link to get a clean, auto-playing video mode with no buttons. It is used to record a short video of the project.

## 4. How to use the app, step by step

### 4.1 The screen

- **Top bar**: "Find 3D models", "Open file", the language button (VI / EN) and "?" (guide).
- **Top left**: the product card with the name, introduction, highlights, price and "Buy now".
- **Middle**: the 3D product.
- **Right side**: the toolbar with all the tools.
- **Bottom**: the product bar. Click a product to show it.

### 4.2 Look around the product

1. Click a product in the bar at the bottom.
2. Hold the left mouse button and drag to turn the product around.
3. Use the mouse wheel to zoom in and out.
4. Hold the right mouse button and drag to move the product on the screen.
5. On a phone or tablet: swipe with one finger to turn, and pinch with two fingers to zoom.
6. Click "Rotate" to start or stop the automatic turning.
7. Click "Reset view" if you get lost. The camera goes back to the start.

### 4.3 Change the color and material

1. Click "Colors" (or click directly on the product). A panel opens next to the toolbar.
2. Click one of the colored circles. The rainbow circle at the end lets you pick any color.
3. Click a material, for example "Leather" or "Chrome".
4. Turn "Keep original pattern when recoloring" on or off to see the difference.
5. Click "Reset" to go back to the original look.
6. Click the X in the corner of the panel to close it.

Some 3D files (usually your own files) have several parts, like a sole and laces. For those files, click the part you want first, then pick the color. The scanned products in the app have only one part, so the color changes the whole product.

### 4.4 Check the size

1. Click "Size". The panel shows the width × height × depth in centimeters.
2. Turn on "Show ruler on product" to see the sizes drawn on the model.
3. Under "Compare with", click "Soda can", "Phone", "Desk" or "170 cm person". The object appears next to the product, so you can see how big it really is. Click "None" to remove it.
4. If a model is lying on its side, click "Stand it up".

### 4.5 Measure two points

1. Click "Measure".
2. Click one point on the product, then a second point. The distance appears in centimeters.
3. You can measure more than once.
4. Click "Clear" to remove all the measurements.
5. Click "Measure" again (or press Esc) to stop measuring.

### 4.6 Change the lighting and background

1. Click "Lighting".
2. Under "Light style", try Studio, Sunset, Dramatic or Showroom.
3. Move the "Brightness" slider if the product looks too dark or too bright. "Main light" changes the strongest lamp.
4. "Shadow on the floor" turns the shadow under the product on or off.
5. Under "Reflections", pick a place (Sunset, City square, Outdoor). Shiny products reflect it. "Reflection" sets how strong it is.
6. Under "Background":
   - Plain: a soft color that follows the light and the reflections.
   - Photo: shows the real place behind the product.
   - Blurred photo: the same place, out of focus. Use "Blur" to change how blurry it is.
7. Click "Reset" at the bottom to go back to the default look.

### 4.7 Share, take a photo, download

- **Share**: click it, then paste the link (Ctrl+V) in a message. Your friend sees the same product, colors, lighting and view. This only works for the products in the bar, not for your own files.
- **Photo**: saves a PNG picture into your Downloads folder. To get a picture without a background, open "Lighting" and turn on "Transparent photo background" first.
- **Download 3D**: saves a .glb file of the product with your colors. You can open it in other 3D apps.

### 4.8 See the product in your room (AR)

1. Open the live demo link on your phone (Chrome on Android, or Safari on iPhone).
2. Choose a product and change its color if you want.
3. Tap "View in room", then "Place in my room".
4. Point the phone at the floor and move it slowly. The product appears at its real size.

On a computer, the app tells you that AR needs a phone.

### 4.9 Buy the product

Click "Buy now" on the product card. The store page opens in a new tab.

### 4.10 Open your own 3D model

1. Click "Open file" and choose a .glb, .gltf, .obj or .zip file. You can also drag the file onto the page.
2. If the model lies on its side, open "Size" and click "Stand it up".
3. If the size looks wrong (for example, a shoe that is 190 cm long), open "Size", type the real length of the longest side in "Real size" (for example 30), and click "Apply".
4. Your own files have no price or "Buy now" button.

### 4.11 Find free models on Sketchfab

1. Click "Find 3D models".
2. Type a word, for example "chair", and click "Search".
3. To download a model you need a free Sketchfab API token:
   - Log in at sketchfab.com.
   - Go to Settings, then "Password & API", and copy your API token.
   - Paste it into the token box in the search window and save it.
4. Click "Open this model". The app shows the author and the license on the product card.

### 4.12 Change the language

Click "VI" or "EN" in the top bar. The app remembers your choice.

## 5. Keyboard shortcuts

| Key | What it does |
|---|---|
| Space | Turn auto-rotate on or off |
| R | Reset the camera view |
| D | Show or hide the ruler on the product |
| M | Start or stop measuring |
| S | Save a photo |
| U | Stand up a model that is lying on its side |
| Esc | Stop measuring and close the panels |

## 6. Common problems

- **The page is empty or shows an error.** If you opened `index.html` by double-clicking it, it will not work. Use the live demo link, or start a local web server (see section 9, Installation for developers).
- **The product is too dark or too bright.** Open "Lighting" and move "Brightness", or click "Reset".
- **I can't see the product anymore.** Click "Reset view" or press R.
- **My model is lying on its side.** Open "Size" and click "Stand it up", or press U.
- **My model has a strange size.** Open "Size", type the real length in "Real size" and click "Apply".
- **AR does not work.** Use a phone and the https live demo link. Check that the phone supports AR (ARCore on Android, ARKit on iPhone).
- **Sketchfab download fails.** Check that your API token is saved, and that the model allows downloads.

## 7. Known limitations

- **Recoloring is for the whole product.** Each scanned product is one single piece, so you cannot recolor only the sole or the laces.
- **Some materials look odd on scans.** Metal or Chrome on the backpack, for example, keeps the fabric pattern and can look unnatural.
- **The JanSport backpack measures 36.8 cm deep.** This is the real scan: the bag was full and its straps stick out at the back.
- **Your own files may have the wrong size.** Many files do not store real units. Use "Real size" to fix this.
- **AR only works on phones**, and only over a secure (https) link. It does not work on computers.
- **Sketchfab downloads need your own API token**, and some models are not allowed to be downloaded.
- **Share links only work for the products in the bar**, not for files you opened yourself.
- **Prices and "Buy now" links are examples.** They open a store search page. There is no real cart or payment.
- **The app needs the internet**, because three.js and the AR viewer are loaded online.
- **There are only 4 products.** More can be added (see section 9, Installation for developers).

## 8. Future improvements

- Info pins that point to parts of the product and explain them.
- Split scanned products into parts, so you can recolor only the sole or the laces.
- A QR code on the computer screen to open AR on your phone quickly.
- Compare two products side by side.
- A real shopping cart and checkout.
- Let sellers add a name, price and store link to a model they upload.
- Share links for your own files.
- Sign in to Sketchfab with one click instead of pasting a token, and remember downloaded models.
- Smaller model files so the app loads faster.
- Automatically stand up models that lie on their side.
- Measure inside AR.
- More products.

## 9. Installation for developers

You do not need to install any packages. The app is plain HTML and JavaScript, and three.js is loaded from the internet.

1. Download the code:
   ```
   git clone https://github.com/Anhkhoi020103/cs460student.git
   cd cs460student/final
   ```
2. Start a local web server in this folder (Python 3 is the easiest):
   ```
   python -m http.server 8000
   ```
3. Open http://localhost:8000 in your browser.

To add a new product, add one entry to `assets/products.json` (name, introduction, highlights, price, store link and model file) and put the model in `assets/models/`. No code changes are needed.

## 10. How it works

These are the main computer graphics ideas from CS460 that the project uses:

- **Scene graph and transforms**: each model is centered, placed on the floor, turned upright and scaled to its real size (`js/model/loader.js`).
- **Camera**: the camera moves to fit the size of each model (`js/core/camera.js`).
- **Lights and shadows**: three lights (key, fill, rim) and a soft shadow on the floor (`js/core/lights.js`).
- **Materials**: PBR materials with roughness and metalness (`js/model/materials.js`).
- **Environment maps**: HDR images give the reflections and the photo background (`js/env/environment.js`). The plain background color follows the light and the environment (`js/env/backdrop.js`).
- **Raycasting**: finds the point you click on the model, for picking and measuring (`js/tools/picker.js`, `js/tools/ruler.js`).
- **Loading and exporting 3D files**: glTF and OBJ loaders, and a glTF exporter for AR and downloads (`js/tools/ar.js`).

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
```

## 11. Credits

This project was made by Hoang Anh Khoi for CS460 at UMass Boston ([cs460.org](https://cs460.org/)). Thank you to Professor Daniel Haehn and the CS460 staff.

3D models:

- The Reebok shoe, JanSport backpack, Black+Decker toaster and Cole Hardware mug come from [Google Scanned Objects](https://arxiv.org/abs/2204.11918) (Downs et al., 2022). License: [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). I took them from [kevinzakka/mujoco_scanned_objects](https://github.com/kevinzakka/mujoco_scanned_objects) and converted three of them to GLB. Brand names belong to their owners.
- Models from Sketchfab belong to their authors. The app shows the author and license of each one.

HDR images:

- venice_sunset, royal_esplanade and quarry_01 come from [Poly Haven](https://polyhaven.com/) (CC0). I took them from the three.js examples.

Libraries:

- [three.js](https://threejs.org/) r170 (MIT license)
- [Google model-viewer](https://modelviewer.dev/) 4.0, used for AR (Apache-2.0)
- [fflate](https://github.com/101arrowz/fflate) 0.8, used to open .zip files (MIT)
- Google Draco decoder 1.5.7 (Apache-2.0)
- [Sketchfab Data API](https://sketchfab.com/developers/data-api/v3), used to search for models

Other notes:

- The prices and "Buy now" links are examples only (Amazon search pages). They are not real offers.
- AI help: the professor allowed AI tools for this project. Parts of the code and this README were written with help from Claude (Anthropic). I checked and tested everything.
