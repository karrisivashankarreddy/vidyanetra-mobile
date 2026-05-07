import axios from 'axios';

const API = axios.create({
  baseURL: 'http://184.72.67.135:3000'
});

export default API;