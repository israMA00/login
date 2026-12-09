import server from "./server";
import colors from 'colors';


const PORT = process.env.PORT || 6000;

server.listen(PORT, () => {
    console.log(colors.bold.blue(`open app in port ${PORT}`));
});

