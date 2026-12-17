
import {
  Cake,
  Heart,
  Star,
  Award,
  Sparkles,
  ArrowLeft,
  Gift,
  Users
} from "lucide-react";

function About() {
  const features = [
    {
      icon: Cake,
      title: "Delicious Treats",
      description: "A delightful selection of cakes and bakery favourites."
    },
    {
      icon: Heart,
      title: "Made With Love",
      description: "Every celebration deserves something special."
    },
    {
      icon: Star,
      title: "Customer Happiness",
      description: "We aim to make every bakery experience enjoyable."
    },
    {
      icon: Award,
      title: "Quality First",
      description: "We value quality and care in every creation."
    }
  ];

  return (
    <div style={{
      background: "#fffaf6",
      color: "#65432f",
      minHeight: "100vh"
    }}>
      {/* Hero Section */}
      <section style={{
        textAlign: "center",
        padding: "75px 20px",
        background: "linear-gradient(120deg, #f3e2d7, #fff4ec)"
      }}>
        <Sparkles size={42} color="#a16b4d" />

        <p style={{
          letterSpacing: 3,
          fontSize: 12,
          fontWeight: "bold",
          marginTop: 18
        }}>
          OUR LITTLE STORY
        </p>

        <h1 style={{
          fontSize: "clamp(34px, 5vw, 50px)",
          margin: "12px 0"
        }}>
          About Sweet Cravings
        </h1>

        <p style={{
          maxWidth: 700,
          margin: "auto",
          lineHeight: 1.9,
          color: "#80644f",
          fontSize: 16
        }}>
          Every celebration deserves something sweet.
          We bring together delightful cakes and bakery treats
          to make life's special moments even sweeter.
        </p>

        <a href="/menu" style={{
          display: "inline-block",
          marginTop: 25,
          padding: "13px 25px",
          background: "#754b35",
          color: "white",
          textDecoration: "none",
          borderRadius: 8
        }}>
          Explore Our Menu
        </a>
      </section>

      {/* Story Section */}
      <section style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 45,
        padding: "65px 7%"
      }}>
        <img
          src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85"
          alt="Beautiful celebration cake"
          loading="lazy"
          style={{
            width: "100%",
            maxWidth: 460,
            height: 350,
            objectFit: "cover",
            borderRadius: 16,
            boxShadow: "0 10px 25px rgba(80,45,25,0.12)"
          }}
        />

        <div style={{ maxWidth: 470 }}>
          <span style={{
            color: "#a16b4d",
            letterSpacing: 2,
            fontSize: 12,
            fontWeight: "bold"
          }}>
            WHO WE ARE
          </span>

          <h2 style={{
            fontSize: 32,
            margin: "13px 0"
          }}>
            A Little Sweetness in Every Moment
          </h2>

          <p style={{
            lineHeight: 1.9,
            color: "#806e61"
          }}>
            Sweet Cravings Bakery is built around a simple idea:
            making everyday moments and special celebrations
            more memorable with delicious bakery treats.
          </p>

          <p style={{
            lineHeight: 1.9,
            color: "#806e61"
          }}>
            From birthday cakes to wedding celebrations and
            custom creations, we want every customer to find
            something they will love.
          </p>

          <a href="/custom-cakes" style={{
            display: "inline-block",
            marginTop: 12,
            color: "#754b35",
            fontWeight: "bold"
          }}>
            Create Your Custom Cake →
          </a>
        </div>
      </section>

      {/* Mission and Vision */}
      <section style={{
        background: "#fff0e5",
        padding: "55px 7%"
      }}>
        <div style={{
          maxWidth: 1000,
          margin: "auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 25
        }}>
          <div style={{
            background: "white",
            padding: 28,
            borderRadius: 13
          }}>
            <Heart size={32} color="#a16b4d" />
            <h2>Our Mission</h2>
            <p style={{
              lineHeight: 1.8,
              color: "#806e61"
            }}>
              To offer delightful bakery products and create
              a wonderful experience for every customer.
            </p>
          </div>

          <div style={{
            background: "white",
            padding: 28,
            borderRadius: 13
          }}>
            <Gift size={32} color="#a16b4d" />
            <h2>Our Vision</h2>
            <p style={{
              lineHeight: 1.8,
              color: "#806e61"
            }}>
              To make Sweet Cravings a memorable destination
              for cakes, celebrations and sweet moments.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: "65px 7%",
        textAlign: "center"
      }}>
        <span style={{
          color: "#a16b4d",
          letterSpacing: 2,
          fontSize: 12,
          fontWeight: "bold"
        }}>
          WHY SWEET CRAVINGS
        </span>

        <h2 style={{
          fontSize: 32,
          margin: "12px 0"
        }}>
          What Makes Us Special?
        </h2>

        <p style={{
          maxWidth: 600,
          margin: "auto",
          color: "#806e61",
          lineHeight: 1.8
        }}>
          We believe that little details make every sweet
          experience more meaningful.
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 22,
          maxWidth: 1100,
          margin: "38px auto 0"
        }}>
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} style={{
                background: "white",
                border: "1px solid #eddfd5",
                padding: 27,
                borderRadius: 13
              }}>
                <Icon size={36} color="#966346" />

                <h3>{feature.title}</h3>

                <p style={{
                  color: "#806e61",
                  fontSize: 14,
                  lineHeight: 1.8
                }}>
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: "#754b35",
        color: "white",
        textAlign: "center",
        padding: "55px 20px"
      }}>
        <Users size={36} />

        <h2 style={{ fontSize: 30 }}>
          Let's Make Something Sweet!
        </h2>

        <p style={{
          maxWidth: 550,
          margin: "auto",
          lineHeight: 1.8,
          color: "#f3dfd1"
        }}>
          Explore our collection and find the perfect cake
          for your next celebration.
        </p>

        <a href="/menu" style={{
          display: "inline-block",
          marginTop: 22,
          padding: "13px 25px",
          background: "#fff4ec",
          color: "#754b35",
          textDecoration: "none",
          borderRadius: 8,
          fontWeight: "bold"
        }}>
          Browse Our Cakes
        </a>
      </section>

      <footer style={{
        background: "#3f2a20",
        color: "white",
        padding: 25,
        textAlign: "center"
      }}>
        <h3>Sweet Cravings Bakery</h3>
        <p>Making every moment a little sweeter.</p>
        <a href="/" style={{ color: "#f4d7b9" }}>
          <ArrowLeft size={14} style={{ verticalAlign: "middle" }} />
          {" "}Home
        </a>
      </footer>
    </div>
  );
}

export default About;
