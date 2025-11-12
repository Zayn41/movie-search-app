import { useState, useEffect } from "react";
import { fetchMoviesData } from "./api/server";
import { fetchMoviesAllData } from "./api/server";
import { TiStarFullOutline } from "react-icons/ti";

function App() {
	const [movie, setMovie] = useState(null);
	const [search, setSearch] = useState("");
	const [query, setQuery] = useState("");
	const [loader, setLoader] = useState(false);
	const [errorMsg, setErrorMsg] = useState("");
	const [genre, setGenre] = useState([]);
	const [suggestions, setSuggestions] = useState([]);
	const [showSuggestions, setShowSuggestions] = useState(false);

	const handleSearch = (evt) => {
		const value = evt.target.value;
		setSearch(value);
		setErrorMsg("");
	};

	const getMoviesData = async (movieSearch) => {
		try {
			setLoader(true);
			const data = await fetchMoviesAllData(movieSearch);
			if(!data.success) {
				setErrorMsg(data.error);
				setLoader(false);
				return;
			}

			setLoader(false);
			setMovie(data);
		} catch(err) {
			console.error("Internal server Error:", err);
			setLoader(false);
			setErrorMsg("Something went wrong. Please try again later.");
		}
	}

	useEffect(() => {
		if(!query) {
			return;
		}
		
		setMovie(null);
		setErrorMsg("");
		getMoviesData(query);
	}, [query]);

	const getAutoSuggest = async () => {
		try {
			const data = await fetchMoviesData(search);
			if (!data.success) {
				setSuggestions([]);
				return;
			}

			setSuggestions(data.data || []);
		} catch (err) {
			console.error("Internal server error:", err);
			setSuggestions([]);
		}
	};

	useEffect(() => {
		if(!search.trim()) {
			setSuggestions([]);
			setShowSuggestions(false);
			return;
		}

		if(search.length > 1) {
			const delay = setTimeout(() => {
				getAutoSuggest();
				setShowSuggestions(true);

			}, 500);

			return () => clearTimeout(delay);
		} else {
			setSuggestions([]);
			setShowSuggestions(false);
		}
	}, [search]);

	const handleSelect = (title) => {
		setSearch(title);
		setQuery(title);
		setShowSuggestions(false);
		setTimeout(() => setShowSuggestions(false), 100);
	};

	const handlePoster = (poster) => {
		if(!poster || poster === "N/A") {
			return "https://via.placeholder.com/80x120?text=No+Image";
		}

		return poster;

	};

	useEffect(() => {
		if(!movie || !movie.data) {
			return;
		}

		const genres = movie?.data?.Genre ? movie.data.Genre.split(",").map(g => g.trim()) : [];
		setGenre(genres);
	}, [movie]);

	return (
		<div className="bg-gradient-to-br from-emerald-400 to-emerald-500 min-h-screen flex justify-center items-center py-8">
			<div className="movie-container bg-slate-800 max-w-[600px] w-[90%] sm:w-full py-8 sm:py-10 px-5 sm:px-7 
				rounded-md sm:rounded-lg shadow-md shadow-emerald-900/30">
				<div className="text-center">
					<h1 className="font-bold text-2xl sm:text-3xl text-gray-100 mb-2">Movie Search App</h1>
					<p className="text-gray-300 text-xs sm:text-sm font-semibold leading-5 sm:leading-6">
						Discover and explore your favorite movies like never before with our intuitive
						Movie Search App, Your ultimate cinematic companion.
					</p>
				</div>

				<div className="search-box flex justify-center items-center gap-2 sm:gap-5 mt-6">
					<div className="input-box relative flex-1">
						<input onChange={handleSearch} onBlur={() => setTimeout(() => setShowSuggestions(false), 150)} type="text" 
						placeholder="Enter movie name here..." aria-label="Movie search input" className="w-full py-2 px-3 font-semibold
						border-1 border-gray-500 text-xs sm:text-sm rounded-sm bg-slate-900/10 text-gray-200 focus:outline-none
						focus:bg-slate-900/20 focus:border-gray-400 placeholder:text-xs sm:placeholder:text-sm sm:placeholder:font-semibold
						transition-all duration-200" required value={search}/>

						{showSuggestions && suggestions.length > 0 && (
							<div className="absolute left-0 top-full w-full bg-slate-900 border
								border-gray-600 max-h-56 sm:max-h-64 overflow-y-auto z-40">
								<ul className="flex flex-col justify-center gap-0.5">
									{suggestions.map((item) => {
										return (
											<li key={item.imdbID} onMouseDown={() => handleSelect(item.Title)} className="flex gap-3
											bg-slate-800 py-2 px-1 cursor-pointer hover:bg-slate-800/40 transition-colors
											duration-200 ">
												<div className="w-15 sm:w-20 h-auto overflow-hidden flex-shrink-0">
													<img src={handlePoster(item.Poster)} alt={`${item.Title} poster`} className="w-full h-full object-contain" />
												</div>

												<div className="space-y-0.5">
													<div className="text-xs sm:text-sm font-semibold text-gray-300">{item.Title}</div>
													<span className="text-xs sm:text-sm font-semibold text-gray-300">{item.Year}</span>
												</div>
											</li>
										)
									})}
								</ul>
							</div>
						)}
					</div>

					<button onClick={() => {setQuery(search); setShowSuggestions(false)}} disabled={!search.trim()} aria-label="Search for movies"
					 	className="bg-emerald-500 sm:px-11 sm:py-[10px] px-5 py-2 rounded-sm text-black font-semibold 
					 	transition-all transform duration-200 hover:scale-105 hover:bg-emerald-400 text-xs sm:text-sm shadow-lg 
					 	cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed active:scale-95">Search
					</button>
				</div>

				{loader && (
					<div className="flex justify-center items-center text-gray-200 gap-2 font-semibold mt-5">
						<div className="w-6 h-6 border-[3px] border-slate-700 border-t-emerald-300 rounded-full animate-spin"></div>
						Searching...
					</div>
				)}

				{!loader && errorMsg && (
					<p className="mt-5 text-center text-red-400 font-semibold">{errorMsg}</p>
				)}

				{!loader && movie && (
					<div className="flex flex-col justify-center mt-5">
						<div className="flex flex-col sm:flex-row items-center gap-4">
							<div className="img-box w-40 sm:w-52  h-auto overflow-hidden">
								<img src={handlePoster(movie.data.Poster)} alt={`${movie.data.Title} poster`} className="w-full h-full object-contain 
								text-center text-white font-semibold"/>
							</div>

							<div className="space-y-2">
								<div className="content space-y-2 sm:space-y-3 text-center">
									<h1 className="text-center text-white text-xl sm:text-2xl font-semibold">{movie.data.Title}</h1>
									<div className="flex justify-center items-center gap-1">
										<span className="text-yellow-400 text-lg sm:text-xl"><TiStarFullOutline /></span>
										<span className="text-white font-semibold">{movie.data.imdbRating}</span>
									</div>
									<div className="flex justify-center items-center gap-3 text-gray-400">
										<div className="font-medium text-xs sm:text-sm">{movie.data.Rated}</div>
										<div className="font-medium text-xs sm:text-sm">{movie.data.Year}</div>
										<div className="font-medium text-xs sm:text-sm">{movie.data.Runtime}</div>
									</div>
								</div>

								<div className="flex flex-wrap items-center text-white gap-5 sm:gap-8">
									{genre.map((g, index) => {
										return (
											<div key={index} className="border bg-slate-800/20 border-gray-400 py-1 rounded-sm
												px-4 text-xs hover:border-gray-300 hover:bg-slate-800/40 transition-colors duration-300">
												{g}
											</div>
										)
									})}
								</div>
							</div>
						</div>

						<div className="mt-5 space-y-4">
							<div className="space-y-0.5">
								<h4 className="text-lg text-white font-semibold">Plot:</h4>
								<p className="text-gray-400 text-sm leading-6">
									{movie.data.Plot}
								</p>
							</div>
							
							<div className="space-y-0.5">
								<h4 className="text-lg text-white font-semibold">Cast:</h4>
								<p className="text-gray-400 text-sm">
									{movie.data.Actors}
								</p>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default App;

