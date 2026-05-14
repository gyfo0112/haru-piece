import './Landing.scss';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing" style={{ backgroundImage: "url('/images/landing.png')" }}>
        <img className="landing__photo1" src="/images/photo1.png" alt="photos" />

        <div className="landing__center">
          <h1 className="landing__title">
            <span className="landing__title--main">하루조각</span>
            <span className="landing__title--dot">.</span>
          </h1>
          <button className="landing__btn" onClick={() => navigate('/login')}>
            시작하기
          </button>
        </div>

        <img className="landing__diary" src="/images/diary.png" alt="diary" />
      </div>
  );
};

export default Landing;
