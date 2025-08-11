import { useState, useEffect } from 'react'
import css from './App.module.css'
import SearchBar from '../SearchBar/SearchBar'
import { fetchMovies } from '../../services/movieService'
import { type Movie } from '../../types/movie'
import { Toaster } from 'react-hot-toast';
import MovieGrid from '../MovieGrid/MovieGrid'
import ErrorMessage from '../ErrorMessage/ErrorMessage'
import Loader from '../Loader/Loader'
import MovieModal from '../MovieModal/MovieModal'
import toast from 'react-hot-toast';
import { useQuery, keepPreviousData  } from '@tanstack/react-query'
import ReactPaginate from 'react-paginate';


export default function App() {
  
  const [selectedMovie, setSelectedMovie] = useState<null | Movie>(null);

  const [searchMovie, setSearchMovie] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleQuery = async (queryMovie: string) => {
    setSearchMovie(queryMovie)
    setCurrentPage(1)
  }

  const { data, isError, isLoading, isSuccess } = useQuery({
    queryKey: ['movie', searchMovie, currentPage],
    queryFn: () => fetchMovies(searchMovie, currentPage),
    enabled: searchMovie !== "",
    placeholderData: keepPreviousData
  })

  const totalPages = data?.total_pages || 0;
  
  useEffect(() => {
    if (!isLoading && !isError && data?.results?.length === 0) {
      toast('Sorry, but nothing found. Please, repeat the request.');
    }
  }, [data, isError, isLoading]
  )
  
  const selectMovie = (value: Movie | null): void => {
    setSelectedMovie(value)
    console.log(value)
  }

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleQuery} />
      {isLoading && <Loader />}
      {!isLoading && isError && <ErrorMessage />}
      {data?.results &&
        <MovieGrid movies={data?.results} onSelect={selectMovie} />}
      {selectedMovie && <MovieModal movie={selectedMovie} onClose={() => selectMovie(null)} />}
      {isSuccess && totalPages > 1 && <ReactPaginate
        pageCount={totalPages}
        pageRangeDisplayed={5}
        marginPagesDisplayed={1}
        onPageChange={({ selected }) => setCurrentPage(selected + 1)}
        forcePage={currentPage - 1}
        containerClassName={css.pagination}
        activeClassName={css.active}
        nextLabel="→"
        previousLabel="←"
      />}
      <Toaster position="top-center" reverseOrder={false}/>
    </div>
  )
}
