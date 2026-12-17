import DropDownMenu from '../DropDown/DropDown'
import { getClubTeams } from "../../api/clubTeams";
import { PhoneInput } from '../../utils/number_form';
import { mediaUrl } from '../api/config';

import { Link } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'

import './Header.css'


function Header() {
  const [visible, setVisible] = useState(true)
  const prevScrollY = useRef(0);
  const [clubTeams, setClubTeams] = useState([])
  const [showApplicationForm, setShowApplicationForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [phone, setPhone] = useState<string>('');
    
  async function loadClubTeams() {
      try {
          const data = await getClubTeams()
          setClubTeams(data)
      } catch (error) {
          console.error(error)
      }
  }

  const [shouldShow, setShouldShow] = useState(true);

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > prevScrollY.current && currentScrollY > 500) {
      setShouldShow(false);
    }

    else if (currentScrollY < prevScrollY.current && prevScrollY.current > 500) {
      setShouldShow(true);
    }

    prevScrollY.current = currentScrollY;
  };

  useEffect(() => {
    setVisible(shouldShow);
  }, [shouldShow]);

  useEffect(() => {
    loadClubTeams()
    handleScroll()

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')

    const formData = new FormData(e.currentTarget)
    const applicationData = {
      fullname: formData.get('full_name') as string,
      phone: formData.get('phone') as string,
      gender: formData.get('gender') as string,
      age: formData.get('age') as string,
      height: formData.get('height') as string,
      message: formData.get('message') as string
    }
    /* console.log('applicationData:', applicationData) // ← вот это  */

    try {
      const response = await fetch('/api/v1/application/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(applicationData),
      })

      if (response.ok) {
        setSubmitSuccess(true)
        setTimeout(() => {
          setShowApplicationForm(false)
          setSubmitSuccess(false)
          e.currentTarget.reset()
        }, 2000)
      } else {
        const errorData = await response.json()
        setSubmitError(errorData.detail || 'Ошибка при отправке заявки')
      }
    } catch (error) {
      setSubmitError('Ошибка соединения с сервером')
    } finally {
      setSubmitting(false)
    }
  }
    
  return (
    <header className={`header ${visible ? 'header-visible' : 'header-hidden'}`}>
      <div className="header__container">
        <div className="header__logo">
          <Link to={`/`}>
            <img src={mediaUrl("/media/Лого.png")}/>
          </Link>
        </div>

        <nav className="header__nav">
          <Link to="/">Главная</Link>
          <Link to="/news">Новости</Link>
          <Link to="/teams">
              <DropDownMenu title="Команды" slug="team" teams={clubTeams}/>
          </Link>
          <Link to="#">
            <DropDownMenu title="Календарь" slug="calendar" teams={clubTeams}/>
          </Link>
        </nav>
      </div>
      <button className="header__button" onClick={() => setShowApplicationForm(true)}>
        Хочу в команду
      </button>
      
      {showApplicationForm && createPortal(
        <div className="modal-overlay" onClick={() => setShowApplicationForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Заявка в команду</h2>
              <button className="modal-close" onClick={() => setShowApplicationForm(false)}>×</button>
            </div>
            
            {submitSuccess ? (
              <div className="success-message">
                Заявка успешно отправлена!
              </div>
            ) : (
              <form className="application-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="full_name">Имя и Фамилия</label>
                  <input type="text" id="full_name" name="full_name" required />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Номер телефона</label>
                  <PhoneInput
                    value={phone}
                    onChange={setPhone}
                    returnDigits // если не нужен — просто уберите проп
                    name="phone"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="gender">Пол</label>
                  <select id="gender" name="gender" required>
                    <option value="">Выберите пол</option>
                    <option value="male">Мужской</option>
                    <option value="female">Женский</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="age">Возраст</label>
                  <input type="number" id="age" name="age" min="10" max="99" required />
                </div>
                <div className="form-group">
                  <label htmlFor="height">Рост (см)</label>
                  <input type="number" id="height" name="height" min="100" max="250" required />
                </div>
                <div className="form-group">
                  <label htmlFor="message">Опишите свой опыт игры</label>
                  <textarea id="message" name="message" rows={4}></textarea>
                </div>
                
                {submitError && (
                  <div className="error-message">{submitError}</div>
                )}
                
                <button type="submit" className="submit-button" disabled={submitting}>
                  {submitting ? 'Отправка...' : 'Отправить'}
                </button>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </header>
  )
}

export default Header