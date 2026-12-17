import { Link } from 'react-router-dom'
import { mediaUrl } from '../api/config'
import "./PlayerCard.css"

function PlayerCard({ player }: any) {
    return (
        <Link to={`/player/${player.slug}`}
        className="player-card-link">

            <div className="player-card">
                
                <img src={mediaUrl(player.avatar.url)}
                alt={player.first_name}
                className='player-image'/>
                
                <div className='player-info'>
                    {player.last_name} {player.first_name}
                </div>
                <div className="player-number">
                    {player.number}
                </div>
                <p>
                    {player.birth_date}
                </p>

            </div>
        </Link>
    )
}

export default PlayerCard