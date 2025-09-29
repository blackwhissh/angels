import React, { useEffect, useState } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "axios";
import ItemCard from "./ItemCard";

const API_URL = process.env.REACT_APP_API_URL;


const Gallery = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    // Fetch initial items
    axios.get(`${API_URL}/items`).then((res) => {
      setItems(res.data);
    });

    // Setup WebSocket connection
    const socket = new SockJS(`${API_URL}/ws-items`);
    const stompClient = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        stompClient.subscribe("/topic/items", (message) => {
          const newItem = JSON.parse(message.body);
          setItems((prevItems) => [newItem, ...prevItems]);
        });
      },
    });

    stompClient.activate();

    
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
};

export default Gallery;
