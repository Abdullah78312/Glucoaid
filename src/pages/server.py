from flask import Flask, jsonify
from flask_cors import CORS
import requests
from bs4 import BeautifulSoup

app = Flask(__name__)
CORS(app)  # Enable CORS for cross-origin requests

# Base URL for scraping
baseURL = 'https://oladoc.com/pakistan/lahore/diabetologist'
doctors_data = []

# CSS Selectors
dr_img_css = '.od-gold-css-image img'  # Doctor's image selector
dr_name_css = '.d-none a.doctor-name'  # Doctor's name selector
dr_experience_css = '.doc-discription-columns .item .od-wte'  # Experience info selector
satisfied_patients_css = '.doc-discription-columns .item .od-wte .d-inline-block'  # Patient satisfaction info

# Function to fetch and parse HTML content
def get_parser(url):
    response = requests.get(url)
    if response.status_code == 200:
        return BeautifulSoup(response.content, 'html.parser')
    else:
        print(f"Failed to fetch data. Status code: {response.status_code}")
        return None

# Function to scrape doctor data across multiple pages
def getDoctorsData():
    doctors_data.clear()

    for more in range(0, 120, 10):  # Pagination logic
        page_url = f"{baseURL}/{more}"
        soup = get_parser(page_url)
        
        if soup is None:
            print(f"Skipping page {more}, unable to fetch data.")
            continue

        for profile in soup.select('.listitempage .card'):
            try:
                # Extract doctor image
                dr_img = profile.select_one(dr_img_css)
                dr_img_url = dr_img.get('src') or dr_img.get('data-src') if dr_img else "https://via.placeholder.com/300"

                # Extract doctor name
                dr_name = profile.select_one(dr_name_css)
                dr_name_text = dr_name.get_text().strip() if dr_name else "Name not available"

                # Extract doctor experience safely
                experience_elements = profile.select(dr_experience_css)
                if len(experience_elements) > 1:
                    dr_experience = experience_elements[1].get_text().strip()
                else:
                    dr_experience = "Experience not available"

                # Extract satisfied patients safely
                satisfied_patients = profile.select_one(satisfied_patients_css)
                satisfied_patients_text = satisfied_patients.get_text().strip() if satisfied_patients else "Not available"

                # Debugging outputs (remove in production)
                print(f"Doctor: {dr_name_text}, Experience: {dr_experience}, Patients: {satisfied_patients_text}")

                # Add scraped data to the list
                doctors_data.append({
                    'image': dr_img_url,
                    'name': dr_name_text,
                    'experience': dr_experience,
                    'patients_satisfied': satisfied_patients_text,
                    'location': 'Lahore, Pakistan',  # Placeholder location
                    'phone': 'N/A',  # Placeholder phone
                    'email': 'N/A',  # Placeholder email
                    'website': 'https://oladoc.com'  # Placeholder website
                })

            except Exception as e:
                print(f"Error processing doctor profile on page {more}: {e}")

    return doctors_data

@app.route('/api/doctors', methods=['GET'])
def get_doctors():
    doctors = getDoctorsData()
    if not doctors:
        return jsonify({"error": "No doctors found"}), 500
    return jsonify(doctors)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
