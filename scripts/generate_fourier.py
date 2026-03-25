import cv2
import numpy as np
import json
import os

def generate_shape(num_points=5000):
    # Generates a heart shape as a fallback
    t = np.linspace(0, 2*np.pi, num_points)
    x = 16 * np.sin(t)**3
    y = -(13 * np.cos(t) - 5 * np.cos(2*t) - 2 * np.cos(3*t) - np.cos(4*t))
    # Scale and translate
    x = x * 10
    y = y * 10
    
    path = []
    for ix, iy in zip(x, y):
        path.append([ix, iy])
    return np.array(path)

'''def extract_contour(image_path, num_points=5000):
    if not os.path.exists(image_path):
        print(f"Image {image_path} not found. Generating default shape.")
        return generate_shape(num_points)
        
    # Read image, grayscale, threshold
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    _, thresh = cv2.threshold(img, 127, 255, cv2.THRESH_BINARY_INV)
    
    # Find contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not contours:
        return generate_shape(num_points)
        
    # Get largest contour
    largest = max(contours, key=cv2.contourArea)
    
    # Subsample to num_points
    step = max(1, len(largest) // num_points)
    path = []
    for pt in largest[::step][:num_points]:
        path.append([pt[0][0], pt[0][1]])
        
    # Center path
    path = np.array(path)
    path = path - np.mean(path, axis=0)
    return path'''

def extract_contour(image_path, num_points=5000):
    if not os.path.exists(image_path):
        print(f"Image {image_path} not found. Generating default shape.")
        return generate_shape(num_points)
        
    # 1. Read image
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        return generate_shape(num_points)

    # Resize if too large (speeds up the sorting step)
    h, w = img.shape
    if max(h, w) > 800:
        scale = 800 / max(h, w)
        img = cv2.resize(img, (int(w*scale), int(h*scale)))

    # 2. Canny Edge Detection
    # Lower values = more detail, Higher values = cleaner lines
    edges = cv2.Canny(img, 100, 200)
    
    # Get all points where there is an edge
    # numpy returns (row, col) -> (y, x), so we flip to get (x, y)
    points = np.argwhere(edges > 0)
    points = np.fliplr(points).astype(float)
    
    if len(points) < 100:
        print("Not enough edges found. Try lowering Canny thresholds.")
        return generate_shape(num_points)

    # Optimization: If image is too noisy (too many dots), random sample to cap it
    # This prevents the script from freezing on the sorting step
    if len(points) > 10000:
        indices = np.random.choice(len(points), 10000, replace=False)
        points = points[indices]

    print(f"Sorting {len(points)} points to create continuous path...")

    # 3. Nearest Neighbor Sort (Greedy)
    # Connects the dots by always jumping to the closest unvisited point
    path = [points[0]]
    points = np.delete(points, 0, axis=0) # remove start point
    
    current_point = path[0]
    
    # We do a simplified greedy sort
    # (For production speed, we can process in chunks, but this is fine for ~5k-10k points)
    while len(points) > 0:
        # Calculate distance from current point to all other points
        dists = np.sum((points - current_point)**2, axis=1)
        nearest_idx = np.argmin(dists)
        
        current_point = points[nearest_idx]
        path.append(current_point)
        points = np.delete(points, nearest_idx, axis=0)

    path = np.array(path)

    # 4. Resample to exactly num_points
    # This stretches/shrinks the array to match your desired output size
    indices = np.linspace(0, len(path)-1, num_points)
    resampled_path = []
    for i in indices:
        idx_lower = int(np.floor(i))
        idx_upper = int(np.ceil(i))
        weight = i - idx_lower
        
        pt = (1 - weight) * path[idx_lower] + weight * path[idx_upper]
        resampled_path.append(pt)
        
    path = np.array(resampled_path)

    # 5. Center and Flip
    # Images have (0,0) at top-left (y goes down). 
    # Fourier often expects Cartesian (y goes up).
    path = path - np.mean(path, axis=0)
    #path[:, 1] = -path[:, 1] # Flip Y to look upright
    
    return path

'''def dft(x):
    N = len(x)
    fourier = []
    for k in range(N):
        re = 0
        im = 0
        for n in range(N):
            phi = (2 * np.pi * k * n) / N
            re += x[n] * np.cos(phi)
            im -= x[n] * np.sin(phi)
        re = re / N
        im = im / N
        
        freq = k
        amp = np.sqrt(re*re + im*im)
        phase = np.arctan2(im, re)
        fourier.append({
            're': re, 'im': im, 'freq': freq, 'amp': amp, 'phase': phase
        })
    return fourier'''

def dft(x):
    N = len(x)
    # Use NumPy's efficient FFT implementation
    # We divide by N to normalize (so the circles sum up to the original path scale)
    fft_vals = np.fft.fft(x) / N
    
    fourier = []
    for k in range(N):
        val = fft_vals[k]
        fourier.append({
            're': val.real,
            'im': val.imag,
            'freq': k,
            'amp': np.abs(val),
            'phase': np.angle(val)
        })
        
    return fourier

def main():
    path = extract_contour("nabin_profilecopycopy.jpg")
    
    # Treat path as complex numbers
    complex_path = path[:, 0] + 1j * path[:, 1]
    
    # Compute DFT
    fourier_data = dft(complex_path)
    
    # Sort by amplitude (largest epicycles first)
    fourier_data.sort(key=lambda x: x['amp'], reverse=True)
    
    os.makedirs("../public", exist_ok=True)
    with open("../public/portrait-data.json", "w") as f:
        json.dump(fourier_data, f)
        
    print(f"Exported {len(fourier_data)} epicycles to public/portrait-data.json")

if __name__ == "__main__":
    main()
