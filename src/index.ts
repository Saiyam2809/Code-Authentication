import {createServer} from 'node:http';
import {createApplication} from './app/index.js';

async function main() {
    try {
        const server = createServer(createApplication())
        const port = 8080

        server.listen(port, ()=>{
            console.log(`Server is listening on port ${port}`)
        })
    } catch (error) {
        console.error('Error starting server:', error)
        throw error
    }
}

main()
