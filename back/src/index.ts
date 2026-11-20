import server from "./server";


const PORT = process.env.PORT || 6000;

server.listen(PORT, () => {
    console.log(`open app in port ${PORT}`);
});

