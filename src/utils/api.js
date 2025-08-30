import axios from 'axios';
const baseURL = process.env.API_BASE_URL;

export async function getSuggestions(keywords, type) {
    type = type.toLowerCase();
    type = type.slice(0,1).toUpperCase() + type.slice(1);
    const res = await axios.get(`${baseURL}/suggest-perks`, {
        params: { keywords, type }
    });
    return res.data;
}
