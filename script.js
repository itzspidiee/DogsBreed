 document.addEventListener("DOMContentLoaded", function () {
        const fetchBtn = document.getElementById("fetch-btn");
        const dogImage = document.getElementById("dog-image");
        const loadingElement = document.getElementById("loading");
        const errorElement = document.getElementById("error");
        const breedNameElement = document.getElementById("breed-name");
        const breedSelect = document.getElementById("breed-select");

        var breedsList = [];
        var currentBreed = "";

        // Load all breeds when page loads
        async function loadBreeds() {
            try {
                const response = await fetch("https://dog.ceo/api/breeds/list/all");
                const data = await response.json();

                if (data.status === "success") {
                    breedsList = Object.keys(data.message);
                    populateBreedSelect(breedsList);
                    fetchRandomDog();
                }
            } catch (error) {
                console.error("Error fetching breeds:", error);
                errorElement.textContent = "Couldn't load dog breeds. Showing random dogs only.";
                errorElement.style.display = "block";
                fetchRandomDog();
            }
        }

        // Fetch random dog image
        async function fetchRandomDog() {
            var selectedBreed = breedSelect.value;

            // Show loading, hide image and error
            loadingElement.style.display = "block";
            dogImage.style.display = "none";
            errorElement.style.display = "none";
            breedNameElement.textContent = "";

            //Allows user to choose breed and make the link upto the breed
            var apiUrl;
            if(selectedBreed === "random"){
                apiUrl = "https://dog.ceo/api/breeds/image/random";
            }else{
                apiUrl = "https://dog.ceo/api/breed/" + selectedBreed + "/images/random";
            }

            try {
                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }

                const data = await response.json();

                if (data.status === "success") {
                    //Sends a link of dog image to the img tag 
                    dogImage.src = data.message;

                    dogImage.onload = function () {
                        loadingElement.style.display = "none";
                        dogImage.style.display = "block";

                        // Extract and display breed name
                        var breedFromUrl = extractBreedFromUrl(data.message);
                        if (breedFromUrl) {
                            currentBreed = breedFromUrl;
                            var formattedBreed = formatBreedName(breedFromUrl);
                            breedNameElement.textContent = formattedBreed;
                        }
                    };
                } else {
                    throw new Error(data.message || "Failed to fetch dog image");
                }
            } catch (error) {
                loadingElement.style.display = "none";
                errorElement.textContent = "Oops! Couldn't fetch a doggo. Please try again. (" + error.message + ")";
                errorElement.style.display = "block";
                console.error("Error:", error);
            }
        }

        // Add breeds to dropdown
        function populateBreedSelect(breeds) {
            for (var i = 0; i < breeds.length; i++) {
                var option = document.createElement("option");
                option.value = breeds[i];
                option.textContent = formatBreedName(breeds[i]);
                breedSelect.appendChild(option);
            }
        }

        // Extract breed name from image URL
        function extractBreedFromUrl(url) {
            var parts = url.split("/");
            var breedIndex = parts.indexOf("breeds") + 1;
            if (breedIndex > 0 && breedIndex < parts.length) {
                return parts[breedIndex];
            }
            return null;
        }

        // Capitalize breed name
        function formatBreedName(breed) {
            var words = breed.split("-");
            for (var i = 0; i < words.length; i++) {
                words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1);
            }
            return words.join(" ");
        }

        fetchBtn.addEventListener("click", fetchRandomDog);
        loadBreeds();
    });
