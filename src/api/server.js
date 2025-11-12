import axios from "axios";

const API_KEY = "12163ff";

export const fetchMoviesData = async (query) => {
    try {
        const response = await axios.get(`https://www.omdbapi.com/?s=${query.trim()}&apikey=${API_KEY}`);
        if(response.status !== 200 || response.data.Response === "False") {
            return {
                success: false,
                data: [],
                error: response.data.Error || "Error fetching movies",
                status: response.status,
            };
        }

        return {
            success: true,
            message: "Movies fetched successfully!",
            data: response.data.Search,
            status: response.status,
        };
    } catch (err) {
        return {
            success: false,
            data: [],
            error: err.message || "Internal server error",
        };
    }
};

export const fetchMoviesAllData = async (search) => {
    const list = await fetchMoviesData(search);
    if(!list.success || !list.data.length) {
        return { success: false, data: [], error: "No movies found!" };
    }

    const id = list.data[0].imdbID;

    try {
        const response = await axios.get(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`);
        if(response.status !== 200 || response.data.Response === "False") {
            return {
                success: false,
                data: [],
                error: response.data.Error || "Error fetching all details",
                status: response.status,
            };
        }

        return {
            success: true,
            message: "Movies details fetched successfully!",
            data: response.data,
            status: response.status,
        };
    } catch (err) {
        return {
            success: false,
            data: [],
            error: err.message || "Internal server error",
        };
    }
};
