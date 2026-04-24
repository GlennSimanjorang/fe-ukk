import { Link } from "react-router";
import CardBox from "src/components/shared/CardBox";

import AuthLogin from "../authforms/AuthLogin";

import FullLogo from "src/layouts/full/shared/logo/FullLogo";


const Login = () => {
  return (
    <>
      <div className="relative overflow-hidden h-screen bg-lightprimary dark:bg-darkprimary">
        <div className="flex h-full justify-center items-center px-4">
          <CardBox className="md:w-[450px] w-full border-none">
            <div className="mx-auto mb-6">
              <FullLogo />
            </div>
            <AuthLogin />
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Dengan melanjutkan, Anda menyetujui{' '}
              <Link to="/terms-of-service" className="font-medium text-primary">
                Syarat & Ketentuan
              </Link>{' '}
              dan{' '}
              <Link to="/privacy-policy" className="font-medium text-primary">
                Kebijakan Privasi
              </Link>
              .
            </p>
          </CardBox>
        </div>
      </div>
    </>
  );
};

export default Login;
