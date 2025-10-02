import axios from 'axios';
import { ArtworkAPIResponse, Artwork } from '../types/artwork';

const API_BASE_URL = 'https://api.artic.edu/api/v1';

export const fetchArtworks = async (page: number): Promise<ArtworkAPIResponse> => {
  const response = await axios.get<ArtworkAPIResponse>(
    `${API_BASE_URL}/artworks?page=${page}`
  );
  return response.data;
};

export const transformArtwork = (data: ArtworkAPIResponse['data']): Artwork[] => {
  return data.map(item => ({
    id: item.id,
    title: item.title || 'Untitled',
    place_of_origin: item.place_of_origin,
    artist_display: item.artist_display,
    inscriptions: item.inscriptions,
    date_start: item.date_start,
    date_end: item.date_end,
  }));
};
